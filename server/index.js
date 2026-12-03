
require('dotenv').config();

// Server hosting biasanya berjalan di UTC. Tanggal dari database (WIB) dibaca dengan zona ini.
process.env.TZ = process.env.TZ || 'Asia/Jakarta';

const express = require('express');
const cors = require('cors');
const path = require('path');

const db = require('./db');

const app = express();

// Middleware utama
app.use(cors());
app.use(express.json());

// Folder untuk foto merchant
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Route autentikasi
app.use('/api/auth', require('./routes/auth'));

// Cek server dan koneksi database
app.get('/api', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT COUNT(*) AS total FROM products'
    );

    res.json({
      message: 'ReBite API jalan',
      total_products: rows[0].total
    });
  } catch (err) {
    console.error('Database connection error:', err);

    res.status(500).json({
      message: 'Gagal konek ke database'
    });
  }
});

// Route katalog produk
app.use('/api/products', require('./routes/products'));

// Route pesanan
app.use('/api/orders', require('./routes/orders'));

// Route merchant
app.use('/api/merchant', require('./routes/merchant'));

// Route feedback pengguna
app.use('/api/feedback', require('./routes/feedback'));

// Route tidak ditemukan
app.use((req, res) => {
  res.status(404).json({
    message: 'Endpoint tidak ditemukan'
  });
});

// Penanganan error
app.use((err, req, res, next) => {
  console.error('Server error:', err);

  if (err.type === 'entity.too.large' || err.status === 413) {
    return res.status(413).json({
      message: 'Ukuran file terlalu besar. Maksimal 5 MB.'
    });
  }

  res.status(err.status || 500).json({
    message: err.status === 400
      ? 'Format request tidak valid'
      : 'Terjadi kesalahan pada server'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server jalan di port ${PORT}`);
});
