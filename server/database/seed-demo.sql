-- =========================================================
-- ReBite: data demo untuk presentasi / screenshot
-- =========================================================
-- Aman di-import ulang kapan saja (phpMyAdmin: pilih database rebite -> Import -> file ini -> Go).
-- Import schema.sql dulu kalau databasenya masih kosong.
-- Setiap import:
--   - batas pickup 26 produk demo di-reset ke 35 menit s.d. 6 jam dari SEKARANG
--     (import ulang sesaat sebelum presentasi supaya katalog tidak kosong)
--   - pesanan demo (kode RBDEMO...) dibuat ulang
-- Yang TIDAK dilakukan: mengubah struktur tabel, menghapus akun, mengubah password akun yang sudah ada.
-- Semua akun demo password-nya: password123
-- Foto ada di server/uploads/, sumbernya di server/uploads/SUMBER-FOTO.md

-- ---------------------------------------------------------
-- 1. Bersih-bersih
-- ---------------------------------------------------------
-- Produk uji coba dari tim
DELETE FROM products WHERE name = 'Test';

-- Pesanan demo lama (order_items ikut terhapus lewat ON DELETE CASCADE)
DELETE FROM orders WHERE order_code LIKE 'RBDEMO%';

-- ---------------------------------------------------------
-- 2. Akun merchant & konsumen
--    Kalau email sudah ada, akun dibiarkan apa adanya.
-- ---------------------------------------------------------
INSERT INTO users (name, email, password, role, phone, business_name, address, area) VALUES
('Rina Wijaya',   'roti@mail.com',   '$2b$10$gTUrP1qDUEDv23U7dI4lfOlH/bXsGwboK9MxoJmqFozEg7.32qJ2K', 'merchant', '081234567802', 'Roti Pagi Bakery', 'Jl. Tanjung Duren Raya No. 12', 'Tanjung Duren'),
('Budi Santoso',  'kopi@mail.com',   '$2b$10$gTUrP1qDUEDv23U7dI4lfOlH/bXsGwboK9MxoJmqFozEg7.32qJ2K', 'merchant', '081234567803', 'Kopi Seberang',    'Jl. Kyai Tapa No. 45',          'Grogol'),
('Siti Aminah',   'warung@mail.com', '$2b$10$gTUrP1qDUEDv23U7dI4lfOlH/bXsGwboK9MxoJmqFozEg7.32qJ2K', 'merchant', '081234567804', 'Warung Bu Siti',   'Jl. Jelambar Baru No. 8',       'Jelambar'),
('Hendra Gunawan','dapur@mail.com',  '$2b$10$gTUrP1qDUEDv23U7dI4lfOlH/bXsGwboK9MxoJmqFozEg7.32qJ2K', 'merchant', '081234567805', 'Dapur Nusantara',  'Jl. Tomang Raya No. 27',        'Tomang'),
('Maya Kristanti','lumer@mail.com',  '$2b$10$gTUrP1qDUEDv23U7dI4lfOlH/bXsGwboK9MxoJmqFozEg7.32qJ2K', 'merchant', '081234567806', 'Lumer Bakehouse',  'Jl. Letjen S. Parman No. 3',    'Slipi'),
('Andi Pratama',  'andi@mail.com',   '$2b$10$gTUrP1qDUEDv23U7dI4lfOlH/bXsGwboK9MxoJmqFozEg7.32qJ2K', 'konsumen', '081234567801', NULL, NULL, 'Grogol'),
('Nadia Putri',   'nadia@mail.com',  '$2b$10$gTUrP1qDUEDv23U7dI4lfOlH/bXsGwboK9MxoJmqFozEg7.32qJ2K', 'konsumen', '081234567807', NULL, NULL, 'Slipi'),
('Kevin Hartono', 'kevin@mail.com',  '$2b$10$gTUrP1qDUEDv23U7dI4lfOlH/bXsGwboK9MxoJmqFozEg7.32qJ2K', 'konsumen', '081234567808', NULL, NULL, 'Tomang')
ON DUPLICATE KEY UPDATE id = id;

SET @roti   = (SELECT id FROM users WHERE email = 'roti@mail.com');
SET @andi   = (SELECT id FROM users WHERE email = 'andi@mail.com');
SET @nadia  = (SELECT id FROM users WHERE email = 'nadia@mail.com');
SET @kevin  = (SELECT id FROM users WHERE email = 'kevin@mail.com');

-- Produk contoh lama di schema.sql diganti namanya supaya cocok dengan fotonya
UPDATE products SET name = 'Roti Sobek Susu'
WHERE merchant_id = @roti AND name = 'Roti Sobek Cokelat';

-- ---------------------------------------------------------
-- 3. Produk demo (26 menu, 5 kategori, diskon 31–70%, stok 2–10)
--    minutes = batas pickup dari sekarang. < 60 menit = label "mendesak".
-- ---------------------------------------------------------
DROP TEMPORARY TABLE IF EXISTS demo_products;
CREATE TEMPORARY TABLE demo_products (
  email VARCHAR(100),
  name VARCHAR(100),
  category VARCHAR(30),
  description TEXT,
  photo_url VARCHAR(255),
  normal_price INT,
  discount_price INT,
  stock INT,
  minutes INT
);

INSERT INTO demo_products VALUES
-- Roti Pagi Bakery (bakery, Tanjung Duren)
('roti@mail.com',  'Croissant Butter',      'Roti & Pastry', 'Croissant butter berlapis, dipanggang pagi ini. Renyah di luar, lembut di dalam.', '/uploads/croissant-butter.jpg',    22000, 12000,  8, 240),
('roti@mail.com',  'Roti Sobek Susu',       'Roti & Pastry', 'Roti sobek susu yang lembut, cocok untuk sarapan besok pagi.',                    '/uploads/roti-sobek-susu.jpg',     28000, 15000,  6, 300),
('roti@mail.com',  'Donat Gula Isi 3',      'Kue & Dessert', 'Paket 3 donat glaze gula, sisa etalase hari ini.',                                 '/uploads/donat-gula.jpg',          18000,  9000,  5, 180),
('roti@mail.com',  'Roti Tawar Gandum',     'Roti & Pastry', 'Roti tawar gandum utuh yang sudah diiris, tahan 2 hari di suhu ruang.',            '/uploads/roti-tawar-gandum.jpg',   24000, 10000,  4,  45),
('roti@mail.com',  'Pain au Chocolat',      'Roti & Pastry', 'Pastry berlapis mentega dengan isian cokelat batang.',                             '/uploads/pain-au-chocolat.jpg',    25000, 12000,  6, 210),
-- Kopi Seberang (cafe, Grogol)
('kopi@mail.com',  'Es Kopi Susu Literan',  'Minuman',       'Kopi susu gula aren 1 liter, dibuat hari ini. Simpan di kulkas.',                  '/uploads/es-kopi-susu.jpg',        65000, 39000,  3, 120),
('kopi@mail.com',  'Banana Bread Slice',    'Kue & Dessert', 'Potongan banana bread dengan walnut, isi 2 slice.',                                '/uploads/banana-bread.jpg',        25000, 13000,  4, 150),
('kopi@mail.com',  'Sandwich Tuna',         'Snack',         'Sandwich tuna mayo dengan selada, dibuat siang ini.',                              '/uploads/sandwich-tuna.jpg',       32000, 18000,  5,  40),
('kopi@mail.com',  'Matcha Latte',          'Minuman',       'Matcha latte dingin dalam botol 350 ml.',                                          '/uploads/matcha-latte.jpg',        35000, 24000,  2, 200),
('kopi@mail.com',  'Es Americano',          'Minuman',       'Es kopi hitam tanpa gula dalam botol 350 ml.',                                     '/uploads/es-americano.jpg',        28000, 17000,  4, 160),
('kopi@mail.com',  'Kentang Goreng',        'Snack',         'Kentang goreng renyah dengan saus sambal, porsi sedang.',                          '/uploads/kentang-goreng.jpg',      22000, 10000,  5,  58),
-- Warung Bu Siti (warung, Jelambar)
('warung@mail.com','Nasi Ayam Bakar',       'Nasi & Lauk',   'Nasi, ayam bakar bumbu kecap, sambal, dan lalapan.',                               '/uploads/nasi-ayam-bakar.jpg',     30000, 17000,  7, 330),
('warung@mail.com','Nasi Rendang',          'Nasi & Lauk',   'Nasi putih dengan rendang sapi dan sayur nangka.',                                 '/uploads/nasi-rendang.jpg',        35000, 20000,  4, 360),
('warung@mail.com','Nasi Uduk Ayam Goreng', 'Nasi & Lauk',   'Nasi uduk dengan ayam goreng sambal, telur, dan timun.',                           '/uploads/nasi-uduk.jpg',           28000, 15000,  6, 300),
('warung@mail.com','Pisang Goreng Isi 5',   'Snack',         'Pisang goreng kipas renyah, isi 5 potong.',                                        '/uploads/pisang-goreng.jpg',       15000,  6000,  6,  50),
('warung@mail.com','Es Teh Manis Jumbo',    'Minuman',       'Es teh manis gelas jumbo, gula bisa diminta dikurangi.',                           '/uploads/es-teh-manis.jpg',         8000,  5000, 10, 270),
-- Dapur Nusantara (restoran, Tomang)
('dapur@mail.com', 'Nasi Goreng Kampung',   'Nasi & Lauk',   'Nasi goreng kampung dengan telur, ayam suwir, dan kerupuk.',                       '/uploads/nasi-goreng-kampung.jpg', 32000, 16000,  5, 210),
('dapur@mail.com', 'Mie Goreng Jawa',       'Nasi & Lauk',   'Mie goreng jawa dengan sayur, telur, dan acar.',                                   '/uploads/mie-goreng-jawa.jpg',     30000, 12000,  3,  55),
('dapur@mail.com', 'Sate Ayam 10 Tusuk',    'Nasi & Lauk',   'Sate ayam 10 tusuk dengan bumbu kacang dan lontong.',                              '/uploads/sate-ayam.jpg',           40000, 24000,  4, 270),
('dapur@mail.com', 'Es Jeruk Peras',        'Minuman',       'Jeruk peras segar tanpa pengawet, gelas besar.',                                   '/uploads/es-jeruk.jpg',            15000,  9000,  8, 230),
-- Lumer Bakehouse (bakery & dessert, Slipi)
('lumer@mail.com', 'Cheesecake Slice',      'Kue & Dessert', 'Basque burnt cheesecake satu potong, lembut dan creamy.',                          '/uploads/cheesecake.jpg',          38000, 15000,  3, 200),
('lumer@mail.com', 'Brownies Fudge',        'Kue & Dessert', 'Brownies fudge cokelat pekat, isi 4 potong.',                                      '/uploads/brownies-fudge.jpg',      30000,  9000, 10,  35),
('lumer@mail.com', 'Tiramisu Cup',          'Kue & Dessert', 'Tiramisu dalam cup dengan taburan bubuk kakao.',                                   '/uploads/tiramisu.jpg',            35000, 14000,  4, 280),
('lumer@mail.com', 'Croffle Gula Aren',     'Kue & Dessert', 'Croffle renyah dengan siraman saus gula aren.',                                    '/uploads/croffle.jpg',             27000, 13000,  5, 190),
('lumer@mail.com', 'Cinnamon Roll',         'Roti & Pastry', 'Cinnamon roll dengan cream cheese frosting.',                                      '/uploads/cinnamon-roll.jpg',       26000, 13000,  5, 260),
('lumer@mail.com', 'Cookies Cokelat Isi 6', 'Snack',         'Cookies chocolate chunk, isi 6 keping.',                                           '/uploads/cookies-cokelat.jpg',     24000, 12000,  8, 330);

-- Produk yang sudah ada (nama + merchant sama) di-update, jadi tidak dobel
UPDATE products p
JOIN users u ON u.id = p.merchant_id
JOIN demo_products d ON d.email = u.email AND d.name = p.name
SET p.category = d.category,
    p.description = d.description,
    p.photo_url = d.photo_url,
    p.normal_price = d.normal_price,
    p.discount_price = d.discount_price,
    p.stock = d.stock,
    p.pickup_deadline = DATE_ADD(NOW(), INTERVAL d.minutes MINUTE);

-- Produk yang belum ada ditambahkan
INSERT INTO products (merchant_id, name, category, description, photo_url, normal_price, discount_price, stock, pickup_deadline)
SELECT u.id, d.name, d.category, d.description, d.photo_url, d.normal_price, d.discount_price, d.stock,
       DATE_ADD(NOW(), INTERVAL d.minutes MINUTE)
FROM demo_products d
JOIN users u ON u.email = d.email
WHERE NOT EXISTS (SELECT 1 FROM products p WHERE p.merchant_id = u.id AND p.name = d.name);

DROP TEMPORARY TABLE demo_products;

-- ---------------------------------------------------------
-- 4. Pesanan demo untuk Roti Pagi Bakery
--    2 Pesanan Baru, 2 Siap Diambil, 3 Selesai (pendapatan selesai Rp96.000)
--    total = subtotal + biaya layanan Rp1.000
-- ---------------------------------------------------------
SET @croissant = (SELECT id FROM products WHERE merchant_id = @roti AND name = 'Croissant Butter'  ORDER BY id LIMIT 1);
SET @sobek     = (SELECT id FROM products WHERE merchant_id = @roti AND name = 'Roti Sobek Susu'   ORDER BY id LIMIT 1);
SET @donat     = (SELECT id FROM products WHERE merchant_id = @roti AND name = 'Donat Gula Isi 3'  ORDER BY id LIMIT 1);
SET @tawar     = (SELECT id FROM products WHERE merchant_id = @roti AND name = 'Roti Tawar Gandum' ORDER BY id LIMIT 1);

INSERT INTO orders (order_code, consumer_id, merchant_id, subtotal, service_fee, total, status, pickup_deadline, completed_at, created_at) VALUES
('RBDEMO001', @andi,  @roti, 24000, 1000, 25000, 'Pesanan Baru', DATE_ADD(NOW(), INTERVAL 240 MINUTE), NULL, DATE_SUB(NOW(), INTERVAL 12 MINUTE)),
('RBDEMO002', @nadia, @roti, 24000, 1000, 25000, 'Pesanan Baru', DATE_ADD(NOW(), INTERVAL 180 MINUTE), NULL, DATE_SUB(NOW(), INTERVAL 34 MINUTE)),
('RBDEMO003', @kevin, @roti, 10000, 1000, 11000, 'Siap Diambil', DATE_ADD(NOW(), INTERVAL 45 MINUTE),  NULL, DATE_SUB(NOW(), INTERVAL 70 MINUTE)),
('RBDEMO004', @andi,  @roti, 18000, 1000, 19000, 'Siap Diambil', DATE_ADD(NOW(), INTERVAL 180 MINUTE), NULL, DATE_SUB(NOW(), INTERVAL 95 MINUTE)),
('RBDEMO005', @nadia, @roti, 36000, 1000, 37000, 'Selesai',      DATE_SUB(NOW(), INTERVAL 20 HOUR),    DATE_SUB(NOW(), INTERVAL 21 HOUR), DATE_SUB(NOW(), INTERVAL 1 DAY)),
('RBDEMO006', @kevin, @roti, 27000, 1000, 28000, 'Selesai',      DATE_SUB(NOW(), INTERVAL 44 HOUR),    DATE_SUB(NOW(), INTERVAL 45 HOUR), DATE_SUB(NOW(), INTERVAL 2 DAY)),
('RBDEMO007', @andi,  @roti, 30000, 1000, 31000, 'Selesai',      DATE_SUB(NOW(), INTERVAL 68 HOUR),    DATE_SUB(NOW(), INTERVAL 69 HOUR), DATE_SUB(NOW(), INTERVAL 3 DAY));

INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES
((SELECT id FROM orders WHERE order_code = 'RBDEMO001'), @croissant, 'Croissant Butter',  12000, 2),
((SELECT id FROM orders WHERE order_code = 'RBDEMO002'), @sobek,     'Roti Sobek Susu',   15000, 1),
((SELECT id FROM orders WHERE order_code = 'RBDEMO002'), @donat,     'Donat Gula Isi 3',   9000, 1),
((SELECT id FROM orders WHERE order_code = 'RBDEMO003'), @tawar,     'Roti Tawar Gandum', 10000, 1),
((SELECT id FROM orders WHERE order_code = 'RBDEMO004'), @donat,     'Donat Gula Isi 3',   9000, 2),
((SELECT id FROM orders WHERE order_code = 'RBDEMO005'), @croissant, 'Croissant Butter',  12000, 3),
((SELECT id FROM orders WHERE order_code = 'RBDEMO006'), @sobek,     'Roti Sobek Susu',   15000, 1),
((SELECT id FROM orders WHERE order_code = 'RBDEMO006'), @croissant, 'Croissant Butter',  12000, 1),
((SELECT id FROM orders WHERE order_code = 'RBDEMO007'), @sobek,     'Roti Sobek Susu',   15000, 2);
