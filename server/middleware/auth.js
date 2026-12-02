
const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Silakan login terlebih dahulu.'
    });
  }

  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET belum dikonfigurasi.');

    return res.status(500).json({
      message: 'Konfigurasi autentikasi server belum tersedia.'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id || !decoded.role) {
      return res.status(401).json({
        message: 'Token tidak valid.'
      });
    }

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Token tidak valid atau sudah kedaluwarsa.'
    });
  }
}

function authorizeRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Kamu tidak memiliki akses.'
      });
    }

    next();
  };
}

module.exports = {
  authenticateToken,
  authorizeRole
};
