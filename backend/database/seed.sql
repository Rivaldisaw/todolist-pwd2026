-- Data contoh (seed) untuk To Do List
-- Jalankan SETELAH schema.sql:
--   mysql -u root < backend/database/schema.sql
--   mysql -u root < backend/database/seed.sql
-- Aman dijalankan berulang: baris yang id-nya sudah ada akan dilewati (INSERT IGNORE).
-- Kolom password masih placeholder karena login JWT belum dibuat.
-- Nanti diganti hasil password_hash() dari PHP.

USE todolist;

-- 1. Pengguna
INSERT IGNORE INTO pengguna (id, nama, email, password) VALUES
(1, 'Pengguna Uji',   'uji@example.com',   'belum-di-hash'),
(2, 'Budi Santoso',   'budi@example.com',  'belum-di-hash'),
(3, 'Siti Rahmawati', 'siti@example.com',  'belum-di-hash');

-- 2. Kategori
INSERT IGNORE INTO kategori (id, pengguna_id, nama_kategori, warna) VALUES
(1, 1, 'Kuliah',     '#3B82F6'),
(2, 1, 'Pribadi',    '#10B981'),
(3, 1, 'Organisasi', '#F59E0B'),
(4, 2, 'Pekerjaan',  '#EF4444'),
(5, 3, 'Kuliah',     '#8B5CF6');

-- 3. Kegiatan
-- prioritas: rendah | sedang | tinggi
-- status   : belum | proses | selesai
INSERT IGNORE INTO kegiatan (id, pengguna_id, kategori_id, judul, deskripsi, prioritas, status, tenggat) VALUES
(1,  1, 1,    'Kerjakan tugas Pemrograman Web Dinamis', 'Selesaikan milestone backend dan frontend', 'tinggi', 'proses',  '2026-12-20 23:59:00'),
(2,  1, 1,    'Belajar React',                          'Latihan komponen, props, dan state',       'sedang', 'belum',   '2026-12-25 12:00:00'),
(3,  1, 1,    'Baca materi Basis Data',                 'Bab relasi dan normalisasi',               'rendah', 'selesai', '2026-12-10 20:00:00'),
(4,  1, 2,    'Olahraga pagi',                          NULL,                                       'rendah', 'selesai', NULL),
(5,  1, 2,    'Belanja kebutuhan bulanan',              'Beras, sabun, dan alat tulis',             'sedang', 'belum',   '2026-12-19 17:00:00'),
(6,  1, 3,    'Rapat organisasi',                       'Bahas agenda bulan depan',                 'sedang', 'belum',   '2026-12-18 19:00:00'),
(7,  1, NULL, 'Ide proyek akhir',                       'Catatan tanpa kategori',                   'rendah', 'belum',   NULL),
(8,  2, 4,    'Kirim laporan mingguan',                 'Kirim ke atasan lewat email',              'tinggi', 'proses',  '2026-12-18 09:00:00'),
(9,  2, 4,    'Review kode rekan tim',                  NULL,                                       'sedang', 'belum',   '2026-12-21 15:00:00'),
(10, 3, 5,    'Kerjakan makalah',                       'Minimal 10 halaman',                       'tinggi', 'belum',   '2026-12-22 23:59:00'),
(11, 3, 5,    'Persiapan presentasi',                   'Buat slide dan latihan',                   'sedang', 'proses',  '2026-12-23 10:00:00');
