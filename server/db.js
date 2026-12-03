const mysql = require('mysql2/promise');
require('dotenv').config();

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  dateStrings: true,
});

// MySQL di hosting biasanya pakai UTC. Samakan ke WIB supaya NOW() dan batas pickup
// cocok dengan jam yang dilihat pengguna.
db.pool.on('connection', (connection) => {
  connection.query(`SET time_zone = '${process.env.DB_TIME_ZONE || '+07:00'}'`);
});

module.exports = db;
