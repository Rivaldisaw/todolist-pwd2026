# To Do List (Tim TaskForge)

Aplikasi daftar kegiatan berbasis web untuk mencatat, mengelompokkan, dan memantau kegiatan harian. Backend (RESTful API) dan frontend dipisah, dengan rencana autentikasi JWT agar data tiap pengguna terlindungi.

Mata kuliah: Pemrograman Web Dinamis 2026

## Anggota Kelompok

| Nama | NIM | Peran |
|---|---|---|
| Muhammad Rivaldi Abdullah (Ketua) | 2400018166 | Backend Developer (PHP REST API) |
| Elyza | 2400018106 | UI/UX Designer & Frontend Developer |
| Nuralfisyah | 2400018137 | Frontend Developer (React) |
| M. Effendi Yusuf | 2400018142 | QA & Dokumentasi |
| Gilang Prayudha Ariyanto | 2438018220 | Database Admin |

## Fitur

- [x] CRUD kegiatan (judul, deskripsi, tenggat, prioritas, status)
- [x] Tandai selesai / belum selesai (lewat update status)
- [ ] Registrasi dan login (JWT)
- [ ] Kategori kegiatan
- [ ] Filter dan pencarian (status, kategori, tanggal)

## Teknologi

| Bagian | Teknologi |
|---|---|
| Backend | PHP (RESTful API), PDO, prepared statement dan `strip_tags` (anti SQL injection dan XSS) |
| Autentikasi | JWT (direncanakan) |
| Frontend | React, Vite, Fetch API (async/await) |
| Basis data | MySQL |
| Deployment | Frontend di Vercel atau Netlify |

## Struktur Folder

```
todolist-pwd2026/
├── backend/            # PHP REST API
│   ├── config/         # Koneksi DB
│   ├── controllers/
│   ├── models/
│   ├── helpers/
│   ├── routes/
│   ├── database/       # schema.sql, seed.sql
│   └── docs/           # Koleksi Postman
├── frontend/           # React + Vite
│   └── src/
│       ├── components/
│       ├── pages/
│       └── lib/        # API client
└── README.md
```

## Cara Setup

### Backend

Prasyarat: PHP 8+ dan MySQL.

```bash
# 1. Ambil kode
git clone https://github.com/Rivaldisaw/todolist-pwd2026.git
cd todolist-pwd2026

# 2. (macOS) pasang PHP dan MySQL
brew install php mysql
brew services start mysql

# 3. Import skema database (dan data contoh jika ada)
mysql -u root < backend/database/schema.sql
mysql -u root < backend/database/seed.sql   # opsional, jalankan sekali

# 4. Jalankan server
cd backend
php -S localhost:8000 index.php
```

Tes cepat:

```bash
curl http://localhost:8000/api/kegiatan
```

Hasil yang benar: `{"success":true,"data":[...]}`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Dokumentasi API

Base URL: `http://localhost:8000`

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/kegiatan` | Ambil semua kegiatan |
| GET | `/api/kegiatan/{id}` | Ambil satu kegiatan |
| POST | `/api/kegiatan` | Tambah kegiatan |
| PUT | `/api/kegiatan/{id}` | Ubah kegiatan (boleh sebagian field) |
| DELETE | `/api/kegiatan/{id}` | Hapus kegiatan |

### Body POST / PUT

```json
{
  "judul": "Tugas PWD",
  "deskripsi": "Kerjakan milestone",
  "prioritas": "tinggi",
  "status": "belum",
  "tenggat": "2026-12-31 23:59:00",
  "kategori_id": null
}
```

| Field | Aturan |
|---|---|
| `judul` | Wajib, maksimal 255 karakter |
| `deskripsi` | Opsional |
| `prioritas` | `rendah`, `sedang`, atau `tinggi` |
| `status` | `belum` (default), `proses`, atau `selesai` |
| `tenggat` | Opsional, format `YYYY-MM-DD HH:MM:SS` |
| `kategori_id` | Opsional, angka |

Pada PUT, field yang tidak dikirim tetap memakai nilai lama. Contoh: `{"status":"selesai"}`.

### Format respons

Berhasil:

```json
{ "success": true, "message": "Kegiatan berhasil ditambahkan", "data": { } }
```

Gagal:

```json
{ "success": false, "message": "Validasi gagal", "errors": { "judul": "Judul wajib diisi" } }
```

Data tidak ditemukan mengembalikan kode 404 dengan pesan `Kegiatan tidak ditemukan`.

## Pengujian

Koleksi Postman ada di [`backend/docs/todolist-api.postman_collection.json`](backend/docs/todolist-api.postman_collection.json). Cara pakai: Postman, Import, pilih file tersebut, lalu jalankan folder secara berurutan (Collection Runner).

| No | Skenario | Endpoint | Hasil yang diharapkan | Hasil aktual | Status |
|---|---|---|---|---|---|
| 1 | Ambil semua kegiatan | GET `/api/kegiatan` | `success: true`, data berupa array | | |
| 2 | Tambah kegiatan valid | POST `/api/kegiatan` | `success: true`, data berisi `id` | | |
| 3 | Tambah dengan judul kosong | POST `/api/kegiatan` | `Validasi gagal`, `Judul wajib diisi` | | |
| 4 | Ambil satu kegiatan | GET `/api/kegiatan/{id}` | Data sesuai id | | |
| 5 | Ubah status saja | PUT `/api/kegiatan/{id}` | `Kegiatan berhasil diperbarui`, status berubah | | |
| 6 | Ubah dengan status tidak valid | PUT `/api/kegiatan/{id}` | `Validasi gagal` | | |
| 7 | Ubah id yang tidak ada | PUT `/api/kegiatan/999` | 404 `Kegiatan tidak ditemukan` | | |
| 8 | Hapus kegiatan | DELETE `/api/kegiatan/{id}` | `Kegiatan berhasil dihapus` | | |
| 9 | Ambil data yang sudah dihapus | GET `/api/kegiatan/{id}` | 404 `Kegiatan tidak ditemukan` | | |

## Alur Kerja Git

1. Buat branch dari `main`: `git checkout -b feat/nama-fitur`
2. Commit tiap ada progres dengan pesan yang jelas, misalnya `feat: add ...`
3. Push dan buat Pull Request ke `main`
4. Setiap anggota commit dari akun GitHub masing-masing
