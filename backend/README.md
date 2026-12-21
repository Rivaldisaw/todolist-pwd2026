# Backend To Do List

Backend aplikasi To Do List menggunakan PHP REST API dengan JWT authentication dan role-based access control.

## Setup Lokal

### 1. Persiapan Database

```bash
# Buat database dan table
mysql -u root < database/schema.sql

# Insert data test
mysql -u root < database/seed.sql
```

### 2. Konfigurasi JWT Secret

```bash
# Copy .env.example ke .env
cp .env.example .env

# Generate JWT_SECRET (Linux/Mac)
openssl rand -hex 32

# Paste hasil di .env sebagai JWT_SECRET=...
```

### 3. Run Server

```bash
cd backend
php -S localhost:8000 index.php
```

Server akan berjalan di `http://localhost:8000`

## Endpoints

### Authentication (Tidak perlu token)

- **POST /api/auth/register** — Registrasi pengguna baru
  - Body: `{nama, email, password, peran?}`
  - Response: `{success, message, data: {id, nama, email, peran}}`

- **POST /api/auth/login** — Login dan dapatkan JWT token
  - Body: `{email, password}`
  - Response: `{success, message, data: {token, user}}`

### Kegiatan (Perlu token di header Authorization: Bearer <token>)

- **GET /api/kegiatan** — Ambil semua kegiatan user
  - Response: `{success, data: [...]}`

- **POST /api/kegiatan** — Tambah kegiatan baru
  - Body: `{judul, deskripsi?, prioritas, status?, kategori_id?, tenggat?}`
  - Response: `{success, message, data: {...}}` (201)

- **GET /api/kegiatan/{id}** — Ambil kegiatan by ID
  - Response: `{success, data: {...}}`

- **PUT /api/kegiatan/{id}** — Update kegiatan
  - Body: Hanya field yang ingin diubah
  - Response: `{success, message, data: {...}}`

- **DELETE /api/kegiatan/{id}** — Hapus kegiatan
  - Response: `{success, message}`

## Status HTTP

- **200** — OK
- **201** — Created
- **400** — Bad Request (ID format invalid)
- **401** — Unauthorized (token tidak ada/invalid/kedaluwarsa)
- **403** — Forbidden (role tidak authorized)
- **404** — Not Found
- **405** — Method Not Allowed
- **422** — Unprocessable Entity (validasi gagal)
- **500** — Server Error

## Testing dengan Postman

Import koleksi: `docs/todolist-api.postman_collection.json`

Atau buat request manual:

```bash
# 1. Register
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nama": "John", "email": "john@example.com", "password": "password123"}'

# 2. Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "uji@example.com", "password": "password123"}'

# 3. GET Kegiatan (ganti TOKEN dengan hasil login)
curl -X GET http://localhost:8000/api/kegiatan \
  -H "Authorization: Bearer TOKEN"

# 4. POST Kegiatan
curl -X POST http://localhost:8000/api/kegiatan \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"judul": "Tugas", "prioritas": "tinggi"}'
```

## Test Accounts

- **User**: uji@example.com / password123
- **Admin**: admin@example.com / password123

Password semua akun di seed.sql sudah di-hash dengan bcrypt.

## Struktur Folder

```
backend/
├── config/          # Database config
├── controllers/     # API controllers (Auth, Kegiatan)
├── middleware/      # Auth middleware & JWT verification
├── models/          # Data models (Pengguna, Kegiatan)
├── helpers/         # Response helper, JWT helper
├── routes/          # API routing
├── database/        # Schema & seed
├── docs/            # Postman collection
├── .env.example     # Environment template
├── .gitignore       # Git ignore
└── index.php        # Front controller
```

## Teknologi

- **PHP 7.4+** (RESTful API)
- **MySQL** (Database)
- **JWT (HS256)** (Authentication)
- **PDO** (Database driver, prepared statement untuk anti SQL injection)
- **Bcrypt** (Password hashing)

