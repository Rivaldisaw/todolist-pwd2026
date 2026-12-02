<?php
require_once __DIR__ . '/../controllers/KegiatanController.php';
require_once __DIR__ . '/../helpers/response.php';

function dispatch(string $method, string $path): void
{
    // Contoh path: /api/kegiatan atau /api/kegiatan/5
    $segments = array_values(array_filter(explode('/', trim($path, '/'))));

    if (($segments[0] ?? '') !== 'api' || ($segments[1] ?? '') !== 'kegiatan') {
        jsonError('Endpoint tidak ditemukan', 404);
    }

    $id = $segments[2] ?? null;

    if ($id !== null && !ctype_digit($id)) {
        jsonError('ID tidak valid', 400);
    }

    $controller = new KegiatanController();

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
