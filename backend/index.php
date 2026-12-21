<?php
require_once __DIR__ . '/.env.php';
// Front controller: semua request masuk lewat sini

header('Content-Type: application/json; charset=utf-8');

// CORS supaya React (Vite, port 5173) bisa mengakses API
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/routes/api.php';

try {
    $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    dispatch($_SERVER['REQUEST_METHOD'], $path);
} catch (PDOException $e) {
    error_log($e->getMessage());
    jsonError('Terjadi kesalahan pada database', 500);
} catch (Throwable $e) {
    error_log($e->getMessage());
    jsonError('Terjadi kesalahan pada server', 500);
}
