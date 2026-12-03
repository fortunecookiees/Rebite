const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

const CATEGORIES = ['Saran', 'Masalah', 'Pujian', 'Lainnya'];

// Tabel feedback juga ada di schema.sql. Dibuat otomatis di sini supaya database
// yang sudah berjalan (lokal maupun Railway) tidak perlu di-import ulang.
db.query(`
  CREATE TABLE IF NOT EXISTS feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    rating TINYINT NOT NULL,
    category ENUM('Saran', 'Masalah', 'Pujian', 'Lainnya') NOT NULL DEFAULT 'Saran',
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  )
`).catch((err) => console.error('Gagal menyiapkan tabel feedback:', err.message));

// POST /api/feedback — kirim masukan (konsumen atau merchant yang sudah login)
router.post('/', authenticateToken, async (req, res) => {
  const rating = Number(req.body?.rating);
  const category = String(req.body?.category || 'Saran');
  const message = String(req.body?.message || '').trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Pilih penilaian 1 sampai 5 bintang.' });
  }
  if (!CATEGORIES.includes(category)) {
    return res.status(400).json({ message: 'Jenis masukan tidak valid.' });
  }
  if (message.length < 5) {
    return res.status(400).json({ message: 'Ceritakan masukanmu minimal 5 karakter.' });
  }
  if (message.length > 1000) {
    return res.status(400).json({ message: 'Masukan maksimal 1000 karakter.' });
  }

  try {
    await db.execute(
      'INSERT INTO feedback (user_id, rating, category, message) VALUES (?, ?, ?, ?)',
      [req.user.id, rating, category, message]
    );
    res.status(201).json({ message: 'Terima kasih! Masukanmu sudah kami terima.' });
  } catch (err) {
    console.error('Feedback error:', err);
    res.status(500).json({ message: 'Gagal mengirim masukan. Silakan coba lagi.' });
  }
});

module.exports = router;
