<?php
require_once __DIR__ . '/../models/Pengguna.php';
require_once __DIR__ . '/../helpers/jwt.php';
require_once __DIR__ . '/../helpers/response.php';

class AuthController
{
    private Pengguna $model;

    public function __construct()
    {
        $this->model = new Pengguna();
    }

    // POST /api/auth/register
    public function register(): void
    {
        $in     = getJsonInput();
        $errors = [];

        // Sanitasi
        $nama  = trim((string) ($in['nama'] ?? ''));
        $email = trim(strtolower((string) ($in['email'] ?? '')));
        $password = (string) ($in['password'] ?? '');
        $peran = $in['peran'] ?? 'user';

        // Validasi
        if ($nama === '') {
            $errors['nama'] = 'Nama wajib diisi';
        } elseif (mb_strlen($nama) > 100) {
            $errors['nama'] = 'Nama maksimal 100 karakter';
        }

        if ($email === '') {
            $errors['email'] = 'Email wajib diisi';
        } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Format email tidak valid';
        } elseif ($this->model->emailExists($email)) {
            $errors['email'] = 'Email sudah terdaftar';
        }

        if ($password === '') {
            $errors['password'] = 'Password wajib diisi';
        } elseif (mb_strlen($password) < 6) {
            $errors['password'] = 'Password minimal 6 karakter';
        }

        if (!in_array($peran, ['user', 'admin'], true)) {
            $errors['peran'] = 'Peran harus user atau admin';
        }

        if ($errors) {
            jsonError('Validasi gagal', 422, $errors);
        }

        // Hash password
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

        // Simpan ke database
        $userId = $this->model->create($nama, $email, $hashedPassword, $peran);

        jsonResponse([
            'success' => true,
            'message' => 'Registrasi berhasil',
            'data' => [
                'id'    => $userId,
                'nama'  => $nama,
                'email' => $email,
                'peran' => $peran,
            ],
        ], 201);
    }

    // POST /api/auth/login
    public function login(): void
    {
        $in = getJsonInput();
        $errors = [];

        $email = trim(strtolower((string) ($in['email'] ?? '')));
        $password = (string) ($in['password'] ?? '');

        // Validasi input
        if ($email === '') {
            $errors['email'] = 'Email wajib diisi';
        }
        if ($password === '') {
            $errors['password'] = 'Password wajib diisi';
        }

        if ($errors) {
            jsonError('Validasi gagal', 422, $errors);
        }

        // Cari pengguna berdasarkan email
        $user = $this->model->getByEmail($email);

        if (!$user || !password_verify($password, $user['password'])) {
            jsonError('Email atau password salah', 401);
        }

        // Generate JWT token
        $secret = getenv('JWT_SECRET');
        if (!$secret) {
            jsonError('Konfigurasi JWT_SECRET tidak ditemukan', 500);
        }

        $token = JWT::encode([
            'id'    => $user['id'],
            'email' => $user['email'],
            'peran' => $user['peran'],
        ], $secret, 3600); // Token berlaku 1 jam

        jsonResponse([
            'success' => true,
            'message' => 'Login berhasil',
            'data' => [
                'token' => $token,
                'user'  => [
                    'id'    => $user['id'],
                    'nama'  => $user['nama'],
                    'email' => $user['email'],
                    'peran' => $user['peran'],
                ],
            ],
        ]);
    }
}
