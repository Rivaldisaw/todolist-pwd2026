<?php
require_once __DIR__ . '/../helpers/jwt.php';
require_once __DIR__ . '/../helpers/response.php';

class AuthMiddleware
{
    /**
     * Verifikasi JWT token dari header Authorization
     * Returns decoded payload jika valid, atau keluar dengan error jika tidak
     */
    public static function verify(): array
    {
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

        if (!$header) {
            jsonError('Token tidak ditemukan', 401);
        }

        if (!preg_match('/^Bearer\s+(.+)$/i', $header, $matches)) {
            jsonError('Format token tidak valid', 401);
        }

        $token = $matches[1];
        $secret = getenv('JWT_SECRET');

        if (!$secret) {
            jsonError('Konfigurasi JWT_SECRET tidak ditemukan', 500);
        }

        $payload = JWT::decode($token, $secret);

        if (!$payload) {
            jsonError('Token tidak valid atau telah kedaluwarsa', 401);
        }

        return $payload;
    }

    /**
     * Verifikasi role (opsional)
     * Gunakan setelah verify() untuk cek peran tertentu
     */
    public static function requireRole(array $payload, string $role): void
    {
        if (($payload['peran'] ?? '') !== $role) {
            jsonError('Anda tidak memiliki akses ke resource ini', 403);
        }
    }

    /**
     * Verifikasi salah satu dari beberapa role
     */
    public static function requireRoles(array $payload, array $roles): void
    {
        if (!in_array($payload['peran'] ?? '', $roles, true)) {
            jsonError('Anda tidak memiliki akses ke resource ini', 403);
        }
    }
}
