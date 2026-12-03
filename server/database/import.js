// Import file SQL ke database yang ada di .env (atau variabel DB_* yang sedang aktif).
// Contoh:
//   npm run db:import -- schema.sql seed-demo.sql
// Untuk database Railway, cukup isi DATABASE_URL dengan MYSQL_PUBLIC_URL dari Railway:
//   $env:DATABASE_URL = "mysql://root:xxx@xxx.proxy.rlwy.net:12345/railway"
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

if (process.env.DATABASE_URL) {
  const url = new URL(process.env.DATABASE_URL);
  process.env.DB_HOST = url.hostname;
  process.env.DB_PORT = url.port || '3306';
  process.env.DB_USER = decodeURIComponent(url.username);
  process.env.DB_PASSWORD = decodeURIComponent(url.password);
  process.env.DB_NAME = url.pathname.replace('/', '') || process.env.DB_NAME;
}

async function main() {
  const files = process.argv.slice(2);
  if (!files.length) {
    console.log('Pakai: npm run db:import -- schema.sql seed-demo.sql');
    process.exit(1);
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
  });
  await connection.query(`SET time_zone = '${process.env.DB_TIME_ZONE || '+07:00'}'`);
  console.log(`Terhubung ke ${process.env.DB_HOST}:${process.env.DB_PORT || 3306}`);

  for (const file of files) {
    let sql = fs.readFileSync(path.join(__dirname, file), 'utf8');
    // schema.sql membuat database "rebite". Kalau DB_NAME lain, pakai nama itu.
    if (process.env.DB_NAME && process.env.DB_NAME !== 'rebite') {
      sql = sql.replace(/\brebite\b(?=;|\s*;)/g, process.env.DB_NAME);
    }
    if (!/^\s*USE\s/im.test(sql) && process.env.DB_NAME) {
      await connection.query(`USE \`${process.env.DB_NAME}\``);
    }
    await connection.query(sql);
    console.log(`✓ ${file} berhasil di-import`);
  }

  await connection.end();
}

main().catch((err) => {
  console.error('Import gagal:', err.message);
  process.exit(1);
});
