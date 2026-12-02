
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const db = require('../db');
const {
  authenticateToken,
  authorizeRole
} = require('../middleware/auth');

const router = express.Router();

const CATEGORIES = [
  'Roti & Pastry',
  'Nasi & Lauk',
  'Kue & Dessert',
  'Minuman',
  'Snack'
];

const SELECT_PRODUCT = `
  SELECT id, merchant_id, name, category, description, photo_url,
    normal_price, discount_price, stock, pickup_deadline, created_at, updated_at
  FROM products
`;

// Semua endpoint hanya dapat diakses merchant yang sudah login.
router.use(authenticateToken, authorizeRole('merchant'));

// ID merchant selalu berasal dari token.
function getMerchantId(req) {
  return Number(req.user.id);
}

function validateProduct(body) {
  const name = String(body.name || '').trim();
  const category = String(body.category || '');
  const description = String(body.description || '').trim();
  const normalPrice = Number(body.normal_price);
  const discountPrice = Number(body.discount_price);
  const stock = Number(body.stock);
  const deadline = String(body.pickup_deadline || '').trim();
  const photoUrl = String(body.photo_url || '').trim();

  if (!name || name.length > 100) {
    return 'Nama produk wajib diisi (maksimal 100 karakter)';
  }

  if (!CATEGORIES.includes(category)) {
    return 'Kategori produk tidak valid';
  }

  if (!Number.isInteger(normalPrice) || normalPrice <= 0) {
    return 'Harga normal harus berupa angka bulat lebih dari 0';
  }

  if (
    !Number.isInteger(discountPrice) ||
    discountPrice <= 0 ||
    discountPrice >= normalPrice
  ) {
    return 'Harga diskon harus lebih dari 0 dan lebih rendah dari harga normal';
  }

  if (!Number.isInteger(stock) || stock < 0) {
    return 'Stok harus berupa bilangan bulat minimal 0';
  }

  if (
    !deadline ||
    Number.isNaN(new Date(deadline).getTime()) ||
    new Date(deadline).getTime() <= Date.now()
  ) {
    return 'Batas pickup harus berupa waktu yang masih akan datang';
  }

  if (description.length > 5000) {
    return 'Deskripsi maksimal 5000 karakter';
  }

  if (photoUrl.length > 255) {
    return 'URL foto maksimal 255 karakter';
  }

  return null;
}

function getProductValues(body) {
  const deadline = String(body.pickup_deadline)
    .trim()
    .replace('T', ' ');

  const formattedDeadline =
    deadline.length === 16
      ? `${deadline}:00`
      : deadline.slice(0, 19);

  return [
    String(body.name).trim(),
    body.category,
    String(body.description || '').trim() || null,
    String(body.photo_url || '').trim() || null,
    Number(body.normal_price),
    Number(body.discount_price),
    Number(body.stock),
    formattedDeadline
  ];
}

// ==============================
// DASHBOARD MERCHANT
// GET /api/merchant/dashboard
// ==============================

router.get('/dashboard', async (req, res) => {
  try {
    const merchantId = getMerchantId(req);

    const [[productStats]] = await db.query(
      `SELECT
        COUNT(*) AS total_products,
        COALESCE(SUM(stock > 0 AND pickup_deadline > NOW()), 0) AS available_products,
        COALESCE(SUM(stock), 0) AS total_stock
      FROM products
      WHERE merchant_id = ?`,
      [merchantId]
    );

    const [[orderStats]] = await db.query(
      `SELECT
        COUNT(*) AS total_orders,
        COALESCE(SUM(status = 'Pesanan Baru'), 0) AS new_orders,
        COALESCE(SUM(status = 'Siap Diambil'), 0) AS ready_orders,
        COALESCE(SUM(status = 'Selesai'), 0) AS completed_orders,
        COALESCE(
          SUM(CASE WHEN status = 'Selesai' THEN total ELSE 0 END),
          0
        ) AS completed_revenue
      FROM orders
      WHERE merchant_id = ?`,
      [merchantId]
    );

    const [recentOrders] = await db.query(
      `SELECT
        o.id,
        o.order_code,
        o.total,
        o.status,
        o.created_at,
        u.name AS consumer_name
      FROM orders o
      JOIN users u ON u.id = o.consumer_id
      WHERE o.merchant_id = ?
      ORDER BY o.created_at DESC
      LIMIT 5`,
      [merchantId]
    );

    const [merchantRows] = await db.query(
      'SELECT business_name FROM users WHERE id = ? AND role = ?',
      [merchantId, 'merchant']
    );

    if (!merchantRows.length) {
      return res.status(404).json({
        message: 'Data merchant tidak ditemukan'
      });
    }

    res.json({
      merchant_name: merchantRows[0].business_name,
      products: productStats,
      orders: orderStats,
      recent_orders: recentOrders
    });
  } catch (err) {
    console.error('Dashboard merchant error:', err);

    res.status(500).json({
      message: 'Gagal mengambil ringkasan dashboard'
    });
  }
});

// ==============================
// DAFTAR PRODUK MERCHANT
// GET /api/merchant/products
// ==============================

router.get('/products', async (req, res) => {
  try {
    const merchantId = getMerchantId(req);

    const [rows] = await db.query(
      `${SELECT_PRODUCT}
       WHERE merchant_id = ?
       ORDER BY created_at DESC`,
      [merchantId]
    );

    res.json(rows);
  } catch (err) {
    console.error('Get products error:', err);

    res.status(500).json({
      message: 'Gagal mengambil produk merchant'
    });
  }
});

// ==============================
// TAMBAH PRODUK
// POST /api/merchant/products
// ==============================

router.post('/products', async (req, res) => {
  const error = validateProduct(req.body);

  if (error) {
    return res.status(400).json({ message: error });
  }

  try {
    const merchantId = getMerchantId(req);

    const [result] = await db.query(
      `INSERT INTO products
        (merchant_id, name, category, description, photo_url,
         normal_price, discount_price, stock, pickup_deadline)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [merchantId, ...getProductValues(req.body)]
    );

    const [rows] = await db.query(
      `${SELECT_PRODUCT}
       WHERE id = ? AND merchant_id = ?`,
      [result.insertId, merchantId]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Add product error:', err);

    res.status(500).json({
      message: 'Gagal menambahkan produk'
    });
  }
});

// ==============================
// EDIT PRODUK
// PUT /api/merchant/products/:productId
// ==============================

router.put('/products/:productId', async (req, res) => {
  const error = validateProduct(req.body);

  if (error) {
    return res.status(400).json({ message: error });
  }

  const productId = Number(req.params.productId);

  if (!Number.isInteger(productId) || productId < 1) {
    return res.status(400).json({
      message: 'ID produk tidak valid'
    });
  }

  try {
    const merchantId = getMerchantId(req);

    const [result] = await db.query(
      `UPDATE products
       SET name = ?,
           category = ?,
           description = ?,
           photo_url = ?,
           normal_price = ?,
           discount_price = ?,
           stock = ?,
           pickup_deadline = ?
       WHERE id = ? AND merchant_id = ?`,
      [...getProductValues(req.body), productId, merchantId]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        message: 'Produk tidak ditemukan'
      });
    }

    const [rows] = await db.query(
      `${SELECT_PRODUCT}
       WHERE id = ? AND merchant_id = ?`,
      [productId, merchantId]
    );

    res.json(rows[0]);
  } catch (err) {
    console.error('Update product error:', err);

    res.status(500).json({
      message: 'Gagal memperbarui produk'
    });
  }
});

// ==============================
// HAPUS PRODUK
// DELETE /api/merchant/products/:productId
// ==============================

router.delete('/products/:productId', async (req, res) => {
  const productId = Number(req.params.productId);

  if (!Number.isInteger(productId) || productId < 1) {
    return res.status(400).json({
      message: 'ID produk tidak valid'
    });
  }

  try {
    const merchantId = getMerchantId(req);

    const [result] = await db.query(
      'DELETE FROM products WHERE id = ? AND merchant_id = ?',
      [productId, merchantId]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        message: 'Produk tidak ditemukan'
      });
    }

    res.json({
      message: 'Produk berhasil dihapus'
    });
  } catch (err) {
    if (
      err.code === 'ER_ROW_IS_REFERENCED_2' ||
      err.code === 'ER_ROW_IS_REFERENCED_1'
    ) {
      return res.status(409).json({
        message: 'Produk sudah memiliki riwayat pesanan, jadi tidak dapat dihapus. Ubah stok menjadi 0 agar tidak tampil di katalog.'
      });
    }

    console.error('Delete product error:', err);

    res.status(500).json({
      message: 'Gagal menghapus produk'
    });
  }
});

// ==============================
// UPLOAD FOTO MERCHANT
// PUT /api/merchant/photo
// ==============================

router.put(
  '/photo',
  express.raw({
    type: ['image/jpeg', 'image/png', 'image/webp'],
    limit: '5mb'
  }),
  async (req, res) => {
    const merchantId = getMerchantId(req);
    const type = req.headers['content-type'];

    const allowed = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp'
    };

    if (!allowed[type]) {
      return res.status(415).json({
        message: 'Format foto harus JPG, PNG, atau WebP'
      });
    }

    if (!Buffer.isBuffer(req.body) || !req.body.length) {
      return res.status(400).json({
        message: 'File foto kosong'
      });
    }

    if (req.body.length > 5 * 1024 * 1024) {
      return res.status(413).json({
        message: 'Ukuran foto maksimal 5 MB'
      });
    }

    try {
      const uploadDir = path.join(__dirname, '..', 'uploads');

      fs.mkdirSync(uploadDir, { recursive: true });

      const filename =
        `merchant-${merchantId}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${allowed[type]}`;

      fs.writeFileSync(
        path.join(uploadDir, filename),
        req.body
      );

      res.status(201).json({
        photo_url: `/uploads/${filename}`
      });
    } catch (err) {
      console.error('Upload photo error:', err);

      res.status(500).json({
        message: 'Gagal menyimpan foto'
      });
    }
  }
);

module.exports = router;
