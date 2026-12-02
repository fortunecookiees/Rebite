
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

function getJwtSecret() {
  return process.env.JWT_SECRET;
}

function getUserData(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    business_name: user.business_name,
    address: user.address,
    area: user.area
  };
}

// REGISTER
router.post('/register', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      business_name,
      address,
      area
    } = req.body;

    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = String(phone || '').trim();
    const cleanBusinessName = String(business_name || '').trim();
    const cleanAddress = String(address || '').trim();
    const cleanArea = String(area || '').trim();

    if (!cleanName || !cleanEmail || !password || !role) {
      return res.status(400).json({
        message: 'Nama, email, password, dan role wajib diisi.'
      });
    }

    if (cleanName.length > 100 || cleanEmail.length > 100) {
      return res.status(400).json({
        message: 'Nama atau email melebihi batas karakter.'
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({
        message: 'Format email tidak valid.'
      });
    }

    if (!['konsumen', 'merchant'].includes(role)) {
      return res.status(400).json({
        message: 'Role harus konsumen atau merchant.'
      });
    }

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        message: 'Password minimal 8 karakter.'
      });
    }

    if (Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({
        message: 'Password terlalu panjang.'
      });
    }

    if (cleanPhone.length > 20) {
      return res.status(400).json({
        message: 'Nomor telepon maksimal 20 karakter.'
      });
    }

    if (
      role === 'merchant' &&
      (!cleanBusinessName || !cleanAddress || !cleanArea)
    ) {
      return res.status(400).json({
        message: 'Informasi usaha wajib diisi.'
      });
    }

    if (
      cleanBusinessName.length > 100 ||
      cleanAddress.length > 255 ||
      cleanArea.length > 50
    ) {
      return res.status(400).json({
        message: 'Informasi usaha melebihi batas karakter.'
      });
    }

    const [existing] = await db.execute(
      'SELECT id FROM users WHERE email = ?',
      [cleanEmail]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: 'Email sudah terdaftar.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const [result] = await db.execute(
      `INSERT INTO users
        (name, email, password, role, phone, business_name, address, area)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cleanName,
        cleanEmail,
        hashedPassword,
        role,
        cleanPhone || null,
        role === 'merchant' ? cleanBusinessName : null,
        role === 'merchant' ? cleanAddress : null,
        role === 'merchant' ? cleanArea : (cleanArea || null)
      ]
    );

    res.status(201).json({
      message: 'Registrasi berhasil.',
      userId: result.insertId
    });
  } catch (error) {
    console.error('Register error:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'Email sudah terdaftar.'
      });
    }

    res.status(500).json({
      message: 'Registrasi gagal. Silakan coba lagi.'
    });
  }
});

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email dan password wajib diisi.'
      });
    }

    if (!getJwtSecret()) {
      console.error('JWT_SECRET belum dikonfigurasi.');

      return res.status(500).json({
        message: 'Konfigurasi autentikasi server belum tersedia.'
      });
    }

    const cleanEmail = String(email).trim().toLowerCase();

    const [users] = await db.execute(
      `SELECT id, name, email, password, role, phone,
              business_name, address, area
       FROM users
       WHERE email = ?`,
      [cleanEmail]
    );

    if (!users.length) {
      return res.status(401).json({
        message: 'Email atau password salah.'
      });
    }

    const user = users[0];

    const validPassword = await bcrypt.compare(
      password,
      user.password
    );

    if (!validPassword) {
      return res.status(401).json({
        message: 'Email atau password salah.'
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role
      },
      getJwtSecret(),
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '1d'
      }
    );

    res.json({
      message: 'Login berhasil.',
      token,
      user: getUserData(user)
    });
  } catch (error) {
    console.error('Login error:', error);

    res.status(500).json({
      message: 'Login gagal. Silakan coba lagi.'
    });
  }
});

// GET PROFILE
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const [users] = await db.execute(
      `SELECT id, name, email, role, phone,
              business_name, address, area
       FROM users
       WHERE id = ?`,
      [req.user.id]
    );

    if (!users.length) {
      return res.status(404).json({
        message: 'Pengguna tidak ditemukan.'
      });
    }

    res.json(getUserData(users[0]));
  } catch (error) {
    console.error('Get profile error:', error);

    res.status(500).json({
      message: 'Gagal mengambil profil.'
    });
  }
});

// UPDATE PROFILE
router.put('/me', authenticateToken, async (req, res) => {
  try {
    const {
      name,
      phone,
      business_name,
      address,
      area
    } = req.body;

    const cleanName = String(name || '').trim();
    const cleanPhone = String(phone || '').trim();
    const cleanArea = String(area || '').trim();

    if (!cleanName) {
      return res.status(400).json({
        message: 'Nama wajib diisi.'
      });
    }

    if (cleanName.length > 100 || cleanPhone.length > 20 || cleanArea.length > 50) {
      return res.status(400).json({
        message: 'Data profil melebihi batas karakter.'
      });
    }

    const [users] = await db.execute(
      'SELECT id, role FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!users.length) {
      return res.status(404).json({
        message: 'Pengguna tidak ditemukan.'
      });
    }

    if (users[0].role === 'merchant') {
      const cleanBusinessName = String(business_name || '').trim();
      const cleanAddress = String(address || '').trim();

      if (!cleanBusinessName || !cleanAddress || !cleanArea) {
        return res.status(400).json({
          message: 'Nama usaha, alamat, dan area wajib diisi.'
        });
      }

      if (cleanBusinessName.length > 100 || cleanAddress.length > 255) {
        return res.status(400).json({
          message: 'Informasi usaha melebihi batas karakter.'
        });
      }

      await db.execute(
        `UPDATE users
         SET name = ?,
             phone = ?,
             business_name = ?,
             address = ?,
             area = ?
         WHERE id = ?`,
        [
          cleanName,
          cleanPhone || null,
          cleanBusinessName,
          cleanAddress,
          cleanArea,
          req.user.id
        ]
      );
    } else {
      await db.execute(
        `UPDATE users
         SET name = ?,
             phone = ?,
             area = ?
         WHERE id = ?`,
        [
          cleanName,
          cleanPhone || null,
          cleanArea || null,
          req.user.id
        ]
      );
    }

    const [updatedUsers] = await db.execute(
      `SELECT id, name, email, role, phone,
              business_name, address, area
       FROM users
       WHERE id = ?`,
      [req.user.id]
    );

    res.json({
      message: 'Profil berhasil diperbarui.',
      user: getUserData(updatedUsers[0])
    });
  } catch (error) {
    console.error('Update profile error:', error);

    res.status(500).json({
      message: 'Gagal memperbarui profil.'
    });
  }
});

module.exports = router;
