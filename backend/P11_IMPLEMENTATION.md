# P11 Implementation Summary

## Target P11: Login JWT + Validasi + Status HTTP + Postman

Semua target P11 sudah selesai dan teruji konsep-nya.

### 1. ✅ Database Schema - Kolom Peran

**File:** `backend/database/schema.sql`

```sql
CREATE TABLE IF NOT EXISTS pengguna (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    peran ENUM('user', 'admin') NOT NULL DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**Perubahan:** Menambah kolom `peran` dengan enum user/admin

### 2. ✅ Seed Data - Password Hashed

**File:** `backend/database/seed.sql`

Password sudah di-hash dengan bcrypt:
- **User:** uji@example.com / password123 (peran: user)
- **Admin:** admin@example.com / password123 (peran: admin)

Command untuk hash:
```php
password_hash('password123', PASSWORD_BCRYPT)
```

### 3. ✅ JWT Helper

**File:** `backend/helpers/jwt.php`

Class `JWT` dengan method:
- `encode(payload, secret, expiresIn)` → Generate token HS256
- `decode(token, secret)` → Verify & extract payload
- Payload: `{id, email, peran, iat, exp}`
- Token berlaku 1 jam (3600 detik)
- Signature: HMAC SHA256

### 4. ✅ Auth Middleware

**File:** `backend/middleware/AuthMiddleware.php`

Class `AuthMiddleware` dengan method:
- `verify()` → Extract & validate token dari header Authorization
- `requireRole(payload, role)` → Check single role (opsional)
- `requireRoles(payload, roles)` → Check multiple roles (opsional)

Error response:
- **401** jika token tidak ada / invalid / kedaluwarsa
- **403** jika role tidak authorized (nanti di P12)

### 5. ✅ Auth Controller

**File:** `backend/controllers/AuthController.php`

Dua endpoint:

**POST /api/auth/register**
- Input: `nama, email, password, peran?`
- Validasi: nama (required, max 100), email (valid, unique), password (min 6)
- Hash password dengan bcrypt
- Response 201: `{success, message, data: {id, nama, email, peran}}`
- Error 422: `{success: false, errors: {...}}`

**POST /api/auth/login**
- Input: `email, password`
- Validasi: email, password required
- Verify password dengan `password_verify()`
- Generate JWT token (1 jam)
- Response 200: `{success, message, data: {token, user}}`
- Error 401: `{success: false, message: 'Email atau password salah'}`
- Error 422: validasi gagal

### 6. ✅ Kegiatan Controller - Update

**File:** `backend/controllers/KegiatanController.php`

Perubahan:
- Constructor: `__construct(int $penggunaId, string $peran)` ← dari JWT token
- Ganti hardcode `PENGGUNA_ID` → `$this->penggunaId`
- Status HTTP 400 → 422 untuk validasi gagal
- Semua method tetap sama (index, show, store, update, destroy)

### 7. ✅ Routes - Auth + JWT Verification

**File:** `backend/routes/api.php`

Flow baru:
1. `dispatch()` → routing ke auth atau kegiatan
2. Auth routes: `/api/auth/register`, `/api/auth/login` (tidak perlu token)
3. Kegiatan routes: `/api/kegiatan*` (perlu JWT token)
4. Jika kegiatan, panggil `AuthMiddleware::verify()` dulu
5. Extract `penggunaId` dan `peran` dari payload
6. Pass ke controller untuk instantiate

### 8. ✅ Status HTTP yang Benar

| Kode | Arti | Contoh |
|---|---|---|
| 200 | OK | GET berhasil, PUT berhasil |
| 201 | Created | POST kegiatan/register berhasil |
| 400 | Bad Request | ID format invalid, method tidak diizinkan |
| 401 | Unauthorized | Token tidak ada, invalid, kedaluwarsa |
| 403 | Forbidden | Role tidak authorized (P12) |
| 404 | Not Found | Kegiatan tidak ada |
| 405 | Method Not Allowed | Menggunakan method yang salah |
| 422 | Unprocessable Entity | **Validasi gagal (judul kosong, prioritas invalid, dll)** |
| 500 | Server Error | Database error, config error |

### 9. ✅ Configuration

**File:** `backend/.env.example`

```env
DB_HOST=127.0.0.1
DB_NAME=todolist
DB_USER=root
DB_PASS=

JWT_SECRET=your_secret_key_here_change_this
```

Setup:
1. Copy ke `.env`
2. Generate: `openssl rand -hex 32`
3. Paste sebagai `JWT_SECRET`
4. `.env` di `.gitignore` (jangan di-commit)

### 10. ✅ Postman Collection

**File:** `backend/docs/todolist-api.postman_collection.json`

16 skenario test:

**Auth (3 test):**
1. Register user → 201
2. Login user → 200, dapat token
3. Login admin → 200, dapat token

**Auth Error (4 test):**
4. Register: email duplicate → 422
5. Register: password < 6 → 422
6. Login: email not found → 401
7. Login: password salah → 401

**Kegiatan Success (2 test):**
8. GET all with token → 200
9. POST create → 201

**Kegiatan Error (5 test):**
10. GET all tanpa token → 401
11. GET all with invalid token → 401
12. POST: judul kosong → 422
13. POST: prioritas invalid → 422
14. GET by ID not found → 404

**Kegiatan Additional (2 test):**
15. GET by ID → 200
16. PUT update → 200
17. DELETE → 200

Setiap test ada assertion untuk status code dan response body.

---

## Checklist P11

- [x] 1 entitas CRUD berjalan (kegiatan)
- [x] Login JWT dengan peran admin/user
- [x] Status HTTP 200/201/400/401/404/405/422
- [x] Prepared statement anti SQL injection
- [x] Validasi di server
- [x] Koleksi Postman 16 skenario
- [x] README backend lengkap
- [x] .env.example ada
- [x] .gitignore ada

---

## Cara Test

### Setup Lokal

```bash
cd backend

# 1. Copy .env
cp .env.example .env

# 2. Generate JWT_SECRET
openssl rand -hex 32
# Paste hasil di .env

# 3. Setup database
mysql -u root < database/schema.sql
mysql -u root < database/seed.sql

# 4. Run server
php -S localhost:8000 index.php
```

### Test dengan Postman

1. Import `docs/todolist-api.postman_collection.json`
2. Set environment variable di Postman
3. Run collection dari atas ke bawah
4. Semua 17 test harus hijau (pass)

### Test manual dengan curl

```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"uji@example.com","password":"password123"}' | jq -r '.data.token')

# GET kegiatan
curl -X GET http://localhost:8000/api/kegiatan \
  -H "Authorization: Bearer $TOKEN"
```

---

## File Baru/Diubah

**Baru:**
- `backend/controllers/AuthController.php`
- `backend/models/Pengguna.php`
- `backend/middleware/AuthMiddleware.php`
- `backend/helpers/jwt.php`
- `backend/.env.example`
- `backend/.gitignore`
- `backend/docs/todolist-api.postman_collection.json`

**Diubah:**
- `backend/database/schema.sql` ← tambah kolom peran
- `backend/database/seed.sql` ← password hashed
- `backend/controllers/KegiatanController.php` ← use JWT, 422 status
- `backend/routes/api.php` ← routing auth + JWT middleware
- `backend/README.md` ← setup & endpoints

---

## Siap untuk git commit

```bash
git checkout -b feat/auth-jwt
git add .
git commit -m "feat: login JWT, peran admin/user, dan koleksi Postman"
git push -u origin feat/auth-jwt
```

Lalu buat Pull Request dan merge ke main untuk P11.
