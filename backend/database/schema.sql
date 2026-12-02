-- Skema basis data To Do List (sesuai ERD Milestone 1)
CREATE DATABASE IF NOT EXISTS todolist CHARACTER SET utf8mb4;
USE todolist;

CREATE TABLE IF NOT EXISTS pengguna (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS kategori (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    pengguna_id BIGINT UNSIGNED NOT NULL,
    nama_kategori VARCHAR(100) NOT NULL,
    warna VARCHAR(20) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (pengguna_id) REFERENCES pengguna(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS kegiatan (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    pengguna_id BIGINT UNSIGNED NOT NULL,
    kategori_id BIGINT UNSIGNED NULL,
    judul VARCHAR(255) NOT NULL,
    deskripsi TEXT,
    prioritas ENUM('rendah','sedang','tinggi') NOT NULL DEFAULT 'sedang',
    status ENUM('belum','proses','selesai') NOT NULL DEFAULT 'belum',
    tenggat DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (pengguna_id) REFERENCES pengguna(id) ON DELETE CASCADE,
    FOREIGN KEY (kategori_id) REFERENCES kategori(id) ON DELETE SET NULL
);

-- Data uji saja: controller masih hardcode PENGGUNA_ID = 1
INSERT IGNORE INTO pengguna (id, nama, email, password)
VALUES (1, 'Pengguna Uji', 'uji@example.com', 'belum-di-hash');
