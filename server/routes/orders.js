
const express = require('express');
const crypto = require('crypto');
const db = require('../db');

const {
  authenticateToken,
  authorizeRole
} = require('../middleware/auth');

const router = express.Router();

const SERVICE_FEE = 1000;

// ======================================================
// POST /api/orders
// CHECKOUT KONSUMEN
// ======================================================

router.post(
  '/',
  authenticateToken,
  authorizeRole('konsumen'),
  async (req, res) => {

    // ID konsumen otomatis diambil dari token login
    const consumerId = req.user.id;
    const rawItems = req.body.items;

    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return res.status(400).json({
        message: 'Keranjang masih kosong.'
      });
    }

    // Validasi produk dan jumlah
    const quantities = new Map();

    for (const item of rawItems) {
      const productId = Number(item.product_id);
      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(productId) ||
        productId < 1 ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 99
      ) {
        return res.status(400).json({
          message: 'Produk atau jumlah pesanan tidak valid.'
        });
      }

      const newQuantity =
        (quantities.get(productId) || 0) + quantity;

      if (newQuantity > 99) {
        return res.status(400).json({
          message: 'Jumlah produk maksimal 99.'
        });
      }

      quantities.set(productId, newQuantity);
    }

    const connection = await db.getConnection();

    let transactionStarted = false;

    try {
      await connection.beginTransaction();
      transactionStarted = true;

      // Pastikan konsumen masih terdaftar
      const [consumers] = await connection.query(
        `SELECT id
         FROM users
         WHERE id = ? AND role = 'konsumen'
         FOR UPDATE`,
        [consumerId]
      );

      if (!consumers.length) {
        await connection.rollback();
        transactionStarted = false;

        return res.status(403).json({
          message: 'Akun konsumen tidak ditemukan.'
        });
      }

      const ids = [...quantities.keys()];
      const placeholders = ids.map(() => '?').join(',');

      // Ambil data produk langsung dari database
      const [products] = await connection.query(
        `SELECT
          p.id,
          p.name,
          p.merchant_id,
          p.discount_price,
          p.stock,
          p.pickup_deadline,
          u.business_name AS merchant_name,
          (p.pickup_deadline <= NOW()) AS is_expired
        FROM products p
        JOIN users u ON u.id = p.merchant_id
        WHERE p.id IN (${placeholders})
          AND u.role = 'merchant'
        FOR UPDATE`,
        ids
      );

      if (products.length !== ids.length) {
        await connection.rollback();
        transactionStarted = false;

        return res.status(409).json({
          message: 'Ada produk yang sudah tidak tersedia. Muat ulang keranjang.'
        });
      }

      // Satu checkout hanya untuk satu merchant
      const merchantIds = new Set(
        products.map(product => Number(product.merchant_id))
      );

      if (merchantIds.size !== 1) {
        await connection.rollback();
        transactionStarted = false;

        return res.status(400).json({
          message: 'Checkout hanya dapat dilakukan untuk produk dari satu merchant. Pisahkan keranjang berdasarkan merchant.'
        });
      }

      let subtotal = 0;
      let pickupDeadline = products[0].pickup_deadline;

      const orderItems = [];

      for (const product of products) {
        const quantity = quantities.get(Number(product.id));

        // Periksa stok
        if (Number(product.stock) < quantity) {
          await connection.rollback();
          transactionStarted = false;

          return res.status(409).json({
            message: `Stok ${product.name} tidak mencukupi. Stok tersedia: ${product.stock}.`
          });
        }

        // Periksa batas pickup
        if (Number(product.is_expired)) {
          await connection.rollback();
          transactionStarted = false;

          return res.status(409).json({
            message: `${product.name} sudah melewati batas waktu pickup.`
          });
        }

        const price = Number(product.discount_price);

        subtotal += price * quantity;

        if (
          new Date(product.pickup_deadline).getTime() <
          new Date(pickupDeadline).getTime()
        ) {
          pickupDeadline = product.pickup_deadline;
        }

        orderItems.push({
          product_id: product.id,
          product_name: product.name,
          price,
          quantity
        });
      }

      const merchantId = products[0].merchant_id;
      const serviceFee = SERVICE_FEE;
      const total = subtotal + serviceFee;

      const orderCode =
        `RB${Date.now().toString().slice(-8)}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

      // Simpan pesanan
      const [orderResult] = await connection.query(
        `INSERT INTO orders (
          order_code,
          consumer_id,
          merchant_id,
          subtotal,
          service_fee,
          total,
          pickup_deadline
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          orderCode,
          consumerId,
          merchantId,
          subtotal,
          serviceFee,
          total,
          pickupDeadline
        ]
      );

      // Simpan detail pesanan dan kurangi stok
      for (const item of orderItems) {
        await connection.query(
          `INSERT INTO order_items (
            order_id,
            product_id,
            product_name,
            price,
            quantity
          )
          VALUES (?, ?, ?, ?, ?)`,
          [
            orderResult.insertId,
            item.product_id,
            item.product_name,
            item.price,
            item.quantity
          ]
        );

        await connection.query(
          `UPDATE products
           SET stock = stock - ?
           WHERE id = ?`,
          [item.quantity, item.product_id]
        );
      }

      await connection.commit();
      transactionStarted = false;

      return res.status(201).json({
        message: 'Pesanan berhasil dibuat. Pembayaran dilakukan saat pickup.',
        order: {
          id: orderResult.insertId,
          order_code: orderCode,
          consumer_id: consumerId,
          merchant_id: merchantId,
          merchant_name: products[0].merchant_name,
          items: orderItems,
          subtotal,
          service_fee: serviceFee,
          total,
          status: 'Pesanan Baru',
          pickup_deadline: pickupDeadline
        }
      });

    } catch (error) {
      if (transactionStarted) {
        await connection.rollback();
      }

      console.error('Checkout error:', error);

      return res.status(500).json({
        message: 'Pesanan gagal diproses. Silakan coba kembali.'
      });

    } finally {
      connection.release();
    }
  }
);


// ======================================================
// GET /api/orders/:id
// DETAIL PESANAN
// Hanya konsumen atau merchant terkait yang bisa melihat
// ======================================================

router.get(
  '/:id',
  authenticateToken,
  async (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: 'ID pesanan tidak valid.'
      });
    }

    try {
      let ownershipCondition;
      let params;

      if (req.user.role === 'konsumen') {
        ownershipCondition = 'o.consumer_id = ?';
        params = [id, req.user.id];

      } else if (req.user.role === 'merchant') {
        ownershipCondition = 'o.merchant_id = ?';
        params = [id, req.user.id];

      } else {
        return res.status(403).json({
          message: 'Akses ditolak.'
        });
      }

      const [orders] = await db.query(
        `SELECT
          o.*,
          m.business_name AS merchant_name,
          m.address AS merchant_address,
          m.area AS merchant_area,
          c.name AS consumer_name,
          c.phone AS consumer_phone
        FROM orders o
        JOIN users m ON o.merchant_id = m.id
        JOIN users c ON o.consumer_id = c.id
        WHERE o.id = ?
          AND ${ownershipCondition}`,
        params
      );

      if (!orders.length) {
        return res.status(404).json({
          message: 'Pesanan tidak ditemukan.'
        });
      }

      const [items] = await db.query(
        `SELECT
          product_id,
          product_name,
          price,
          quantity
        FROM order_items
        WHERE order_id = ?`,
        [id]
      );

      return res.json({
        ...orders[0],
        items
      });

    } catch (error) {
      console.error('Get order detail error:', error);

      return res.status(500).json({
        message: 'Gagal mengambil detail pesanan.'
      });
    }
  }
);


// GET /api/orders/consumer/me
// RIWAYAT PESANAN KONSUMEN
router.get(
  '/consumer/me',
  authenticateToken,
  authorizeRole('konsumen'),
  async (req, res) => {
    try {
      const consumerId = req.user.id;

      const [orders] = await db.query(
        `SELECT
          o.*,
          u.business_name,
          u.address AS merchant_address,
          u.area AS merchant_area
        FROM orders o
        JOIN users u ON o.merchant_id = u.id
        WHERE o.consumer_id = ?
        ORDER BY o.created_at DESC`,
        [consumerId]
      );

      for (const order of orders) {
        const [items] = await db.query(
          `SELECT
            product_id,
            product_name,
            price,
            quantity
          FROM order_items
          WHERE order_id = ?`,
          [order.id]
        );

        order.items = items;
      }

      return res.json({
        success: true,
        data: orders
      });
    } catch (error) {
      console.error('Consumer orders error:', error);

      return res.status(500).json({
        success: false,
        message: 'Gagal memuat pesanan konsumen.'
      });
    }
  }
);

// ======================================================
// GET /api/orders/merchant/me
// DAFTAR PESANAN MERCHANT
// ======================================================

router.get(
  '/merchant/me',
  authenticateToken,
  authorizeRole('merchant'),
  async (req, res) => {

    try {
      // Tidak menggunakan ID dari URL
      const merchantId = req.user.id;

      const [orders] = await db.query(
        `SELECT
          o.*,
          u.name AS consumer_name,
          u.phone AS consumer_phone
        FROM orders o
        JOIN users u ON o.consumer_id = u.id
        WHERE o.merchant_id = ?
        ORDER BY o.created_at DESC`,
        [merchantId]
      );

      for (const order of orders) {
        const [items] = await db.query(
          `SELECT
            product_id,
            product_name,
            price,
            quantity
          FROM order_items
          WHERE order_id = ?`,
          [order.id]
        );

        order.items = items;
      }

      return res.json({
        success: true,
        data: orders
      });

    } catch (error) {
      console.error('Merchant orders error:', error);

      return res.status(500).json({
        success: false,
        message: 'Gagal memuat pesanan merchant.'
      });
    }
  }
);


// ======================================================
// PUT /api/orders/:id/status
// UPDATE STATUS OLEH MERCHANT
// ======================================================

router.put(
  '/:id/status',
  authenticateToken,
  authorizeRole('merchant'),
  async (req, res) => {

    const orderId = Number(req.params.id);
    const merchantId = req.user.id;

    const { status, cancel_reason } = req.body;

    const validStatuses = [
      'Pesanan Baru',
      'Siap Diambil',
      'Selesai',
      'Dibatalkan'
    ];

    if (!Number.isInteger(orderId) || orderId < 1) {
      return res.status(400).json({
        success: false,
        message: 'ID pesanan tidak valid.'
      });
    }

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status pesanan tidak valid.'
      });
    }

    if (
      status === 'Dibatalkan' &&
      cancel_reason &&
      cancel_reason.length > 255
    ) {
      return res.status(400).json({
        success: false,
        message: 'Alasan pembatalan maksimal 255 karakter.'
      });
    }

    const connection = await db.getConnection();

    let transactionStarted = false;

    try {
      await connection.beginTransaction();
      transactionStarted = true;

      // Kunci pesanan dan pastikan milik merchant login
      const [orders] = await connection.query(
        `SELECT id, status, merchant_id
         FROM orders
         WHERE id = ? AND merchant_id = ?
         FOR UPDATE`,
        [orderId, merchantId]
      );

      if (!orders.length) {
        await connection.rollback();
        transactionStarted = false;

        return res.status(404).json({
          success: false,
          message: 'Pesanan tidak ditemukan atau bukan milik tokomu.'
        });
      }

      const order = orders[0];
      const currentStatus = order.status;

      // Validasi perpindahan status
      const allowedTransitions = {
        'Pesanan Baru': [
          'Siap Diambil',
          'Dibatalkan'
        ],
        'Siap Diambil': [
          'Selesai',
          'Dibatalkan'
        ],
        'Selesai': [],
        'Dibatalkan': []
      };

      if (
        !allowedTransitions[currentStatus] ||
        !allowedTransitions[currentStatus].includes(status)
      ) {
        await connection.rollback();
        transactionStarted = false;

        return res.status(400).json({
          success: false,
          message: `Status tidak dapat diubah dari "${currentStatus}" menjadi "${status}".`
        });
      }

      // Jika dibatalkan, kembalikan stok
      if (status === 'Dibatalkan') {

        const [items] = await connection.query(
          `SELECT product_id, quantity
           FROM order_items
           WHERE order_id = ?`,
          [orderId]
        );

        for (const item of items) {
          await connection.query(
            `UPDATE products
             SET stock = stock + ?
             WHERE id = ?`,
            [
              item.quantity,
              item.product_id
            ]
          );
        }
      }

      const reason =
        status === 'Dibatalkan'
          ? (cancel_reason?.trim() || 'Dibatalkan oleh merchant')
          : null;

      // Update status dan catat waktu pesanan selesai diambil
      await connection.query(
        `UPDATE orders
        SET status = ?,
            cancel_reason = ?,
            completed_at = CASE
              WHEN ? = 'Selesai'
              THEN COALESCE(completed_at, CURRENT_TIMESTAMP)
              ELSE completed_at
            END
        WHERE id = ?
          AND merchant_id = ?`,
        [
          status,
          reason,
          status,
          orderId,
          merchantId
        ]
      );

      await connection.commit();
      transactionStarted = false;

      return res.json({
        success: true,
        message: `Status pesanan berhasil diperbarui menjadi "${status}".`
      });

    } catch (error) {
      if (transactionStarted) {
        await connection.rollback();
      }

      console.error('Update order status error:', error);

      return res.status(500).json({
        success: false,
        message: 'Gagal memperbarui status pesanan.'
      });

    } finally {
      connection.release();
    }
  }
);

module.exports = router;
