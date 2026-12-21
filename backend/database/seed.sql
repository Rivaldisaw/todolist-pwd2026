-- Data contoh (dummy) untuk pengujian aplikasi To Do List
USE todolist;

-- 1. Data pengguna (dengan password di-hash menggunakan password_hash() PHP)
-- User: uji@example.com, password: password123
-- Admin: admin@example.com, password: password123
INSERT IGNORE INTO pengguna (id, nama, email, password, peran) VALUES
(1, 'Pengguna Uji', 'uji@example.com', '$2y$12$WM4pGSPriIKoaK/xH4oGRejtwwaBu3/LOvkEyHFkMshkurBXBmqAK', 'user'),
(2, 'Admin', 'admin@example.com', '$2y$12$WM4pGSPriIKoaK/xH4oGRejtwwaBu3/LOvkEyHFkMshkurBXBmqAK', 'admin');

-- 2. Data kategori
INSERT IGNORE INTO kategori (id, pengguna_id, nama_kategori, warna) VALUES
(1, 1, 'Kuliah', 'purple'),
(2, 1, 'Belajar', 'blue'),
(3, 1, 'Pribadi', 'green'),
(4, 1, 'Pekerjaan', 'orange'),
(5, 2, 'Kuliah', 'purple');

-- 3. Data kegiatan
INSERT IGNORE INTO kegiatan (id, pengguna_id, kategori_id, judul, deskripsi, prioritas, status, tenggat) VALUES
(1, 1, 1, 'Tugas Pemrograman Web', 'Membuat REST API To Do List dengan PHP dan MySQL', 'tinggi', 'proses', '2026-12-20 23:59:00'),
(2, 1, 2, 'Belajar Basis Data', 'Review materi normalisasi, relasi tabel, dan foreign key', 'tinggi', 'belum', '2026-12-18 19:00:00'),
(3, 1, 1, 'Laporan Praktikum Jarkom', 'Menyusun laporan hasil konfigurasi jaringan', 'sedang', 'belum', '2026-12-22 17:00:00'),
(4, 1, 1, 'Presentasi Kelompok', 'Menyiapkan slide presentasi progres proyek', 'sedang', 'selesai', '2026-12-10 09:00:00'),
(5, 1, 3, 'Olahraga Pagi', 'Jogging 30 menit di sekitar kampus', 'rendah', 'belum', '2026-12-17 06:30:00'),
(6, 1, 4, 'Review Kode Proyek', 'Memeriksa pull request dan struktur endpoint API', 'sedang', 'proses', '2026-12-19 20:00:00'),
(7, 1, NULL, 'Bayar Uang Kos', 'Transfer pembayaran kos bulan Desember', 'tinggi', 'belum', '2026-12-25 12:00:00'),
(8, 1, 3, 'Baca Buku Referensi', 'Membaca bab lanjutan tentang perancangan sistem informasi', 'rendah', 'selesai', NULL),
(9, 2, 5, 'Kerja Kelompok UI/UX', 'Diskusi desain antarmuka aplikasi', 'sedang', 'belum', '2026-12-21 14:00:00');
