<?php
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/KegiatanController.php';
require_once __DIR__ . '/../controllers/KategoriController.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../helpers/response.php';

function dispatch(string $method, string $path): void
{
    // Contoh path: /api/auth/register, /api/kegiatan, /api/kegiatan/5, /api/kategori, /api/kategori/3
    $segments = array_values(array_filter(explode('/', trim($path, '/'))));

    if (($segments[0] ?? '') !== 'api') {
        jsonError('Endpoint tidak ditemukan', 404);
    }

    // Routes auth (tidak perlu token)
    if (($segments[1] ?? '') === 'auth') {
        handleAuth($method, $segments);
        return;
    }

    // Routes kegiatan (perlu token)
    if (($segments[1] ?? '') === 'kegiatan') {
        handleKegiatan($method, $segments);
        return;
    }

    // Routes kategori (perlu token)
    if (($segments[1] ?? '') === 'kategori') {
        handleKategori($method, $segments);
        return;
    }

    jsonError('Endpoint tidak ditemukan', 404);
}

function handleAuth(string $method, array $segments): void
{
    $action = $segments[2] ?? '';

    if ($action === 'register' && $method === 'POST') {
        $controller = new AuthController();
        $controller->register();
    } elseif ($action === 'login' && $method === 'POST') {
        $controller = new AuthController();
        $controller->login();
    } else {
        jsonError('Endpoint tidak ditemukan', 404);
    }
}

function handleKegiatan(string $method, array $segments): void
{
    // Verifikasi JWT token
    $payload = AuthMiddleware::verify();
    $penggunaId = $payload['id'];
    $peran = $payload['peran'];

    $id = $segments[2] ?? null;

    if ($id !== null && !ctype_digit($id)) {
        jsonError('ID tidak valid', 400);
    }

    $controller = new KegiatanController($penggunaId, $peran);

    if ($id === null) {
        switch ($method) {
            case 'GET':  $controller->index(); break;
            case 'POST': $controller->store(); break;
            default:     jsonError('Method tidak diizinkan', 405);
        }
    } else {
        switch ($method) {
            case 'GET':    $controller->show((int) $id); break;
            case 'PUT':    $controller->update((int) $id); break;
            case 'DELETE': $controller->destroy((int) $id); break;
            default:       jsonError('Method tidak diizinkan', 405);
        }
    }
}

function handleKategori(string $method, array $segments): void
{
    // Verifikasi JWT token
    $payload = AuthMiddleware::verify();
    $penggunaId = $payload['id'];
    $peran = $payload['peran'];

    $id = $segments[2] ?? null;

    if ($id !== null && !ctype_digit($id)) {
        jsonError('ID tidak valid', 400);
    }

    $controller = new KategoriController($penggunaId, $peran);

    if ($id === null) {
        switch ($method) {
            case 'GET':  $controller->index(); break;
            case 'POST': $controller->store(); break;
            default:     jsonError('Method tidak diizinkan', 405);
        }
    } else {
        switch ($method) {
            case 'GET':    $controller->show((int) $id); break;
            case 'PUT':    $controller->update((int) $id); break;
            case 'DELETE': $controller->destroy((int) $id); break;
            default:       jsonError('Method tidak diizinkan', 405);
        }
    }
}
