<?php
require_once __DIR__ . '/../models/Kegiatan.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../helpers/response.php';

class KegiatanController
{
    private int $penggunaId;
    private string $peran;

    private const PRIORITAS = ['rendah', 'sedang', 'tinggi'];
    private const STATUS    = ['belum', 'proses', 'selesai'];

    private Kegiatan $model;

    public function __construct(int $penggunaId, string $peran)
    {
        $this->penggunaId = $penggunaId;
        $this->peran = $peran;
        $this->model = new Kegiatan();
    }

    // GET /api/kegiatan
    public function index(): void
    {
        $data = $this->model->getAll($this->penggunaId);
        jsonResponse(['success' => true, 'data' => $data]);
    }

    // GET /api/kegiatan/{id}
    public function show(int $id): void
    {
        $row = $this->model->getById($id, $this->penggunaId);
        if (!$row) {
            jsonError('Kegiatan tidak ditemukan', 404);
        }
        jsonResponse(['success' => true, 'data' => $row]);
    }

    // POST /api/kegiatan
    public function store(): void
    {
        $in     = getJsonInput();
        $errors = [];

        // Sanitasi: trim + buang tag HTML (anti XSS)
        $judul     = trim(strip_tags((string) ($in['judul'] ?? '')));
        $deskripsi = trim(strip_tags((string) ($in['deskripsi'] ?? '')));
        $prioritas = $in['prioritas'] ?? 'sedang';
        $status    = $in['status'] ?? 'belum';
        $tenggat   = $in['tenggat'] ?? null;
        $kategori  = $in['kategori_id'] ?? null;

        // Validasi
        if ($judul === '') {
            $errors['judul'] = 'Judul wajib diisi';
        } elseif (mb_strlen($judul) > 255) {
            $errors['judul'] = 'Judul maksimal 255 karakter';
        }
        if (!in_array($prioritas, self::PRIORITAS, true)) {
            $errors['prioritas'] = 'Prioritas harus: ' . implode(', ', self::PRIORITAS);
        }
        if (!in_array($status, self::STATUS, true)) {
            $errors['status'] = 'Status harus: ' . implode(', ', self::STATUS);
        }
        if ($tenggat !== null && $tenggat !== '') {
            $dt = date_create((string) $tenggat);
            if (!$dt) {
                $errors['tenggat'] = 'Format tenggat tidak valid (contoh: 2026-12-31 23:59:00)';
            } else {
                $tenggat = $dt->format('Y-m-d H:i:s');
            }
        } else {
            $tenggat = null;
        }
        if ($kategori !== null && $kategori !== '' && !ctype_digit((string) $kategori)) {
            $errors['kategori_id'] = 'kategori_id harus angka';
        }

        if ($errors) {
            jsonError('Validasi gagal', 422, $errors);
        }

        $id = $this->model->create($this->penggunaId, [
            'kategori_id' => ($kategori === null || $kategori === '') ? null : (int) $kategori,
            'judul'       => $judul,
            'deskripsi'   => $deskripsi,
            'prioritas'   => $prioritas,
            'status'      => $status,
            'tenggat'     => $tenggat,
        ]);

        $row = $this->model->getById($id, $this->penggunaId);
        jsonResponse(['success' => true, 'message' => 'Kegiatan berhasil ditambahkan', 'data' => $row], 201);
    }
    // PUT /api/kegiatan/{id}
    public function update(int $id): void
    {
        $existing = $this->model->getById($id, $this->penggunaId);
        if (!$existing) {
            jsonError('Kegiatan tidak ditemukan', 404);
        }

        $in     = getJsonInput();
        $errors = [];

        // Field yang tidak dikirim tetap memakai nilai lama
        $judul = array_key_exists('judul', $in)
            ? trim(strip_tags((string) $in['judul']))
            : $existing['judul'];
        $deskripsi = array_key_exists('deskripsi', $in)
            ? trim(strip_tags((string) $in['deskripsi']))
            : (string) $existing['deskripsi'];
        $prioritas = $in['prioritas'] ?? $existing['prioritas'];
        $status    = $in['status'] ?? $existing['status'];
        $tenggat   = array_key_exists('tenggat', $in) ? $in['tenggat'] : $existing['tenggat'];
        $kategori  = array_key_exists('kategori_id', $in) ? $in['kategori_id'] : $existing['kategori_id'];

        // Validasi
        if ($judul === '') {
            $errors['judul'] = 'Judul wajib diisi';
        } elseif (mb_strlen($judul) > 255) {
            $errors['judul'] = 'Judul maksimal 255 karakter';
        }
        if (!in_array($prioritas, self::PRIORITAS, true)) {
            $errors['prioritas'] = 'Prioritas harus: ' . implode(', ', self::PRIORITAS);
        }
        if (!in_array($status, self::STATUS, true)) {
            $errors['status'] = 'Status harus: ' . implode(', ', self::STATUS);
        }
        if ($tenggat !== null && $tenggat !== '') {
            $dt = date_create((string) $tenggat);
            if (!$dt) {
                $errors['tenggat'] = 'Format tenggat tidak valid (contoh: 2026-12-31 23:59:00)';
            } else {
                $tenggat = $dt->format('Y-m-d H:i:s');
            }
        } else {
            $tenggat = null;
        }
        if ($kategori !== null && $kategori !== '' && !ctype_digit((string) $kategori)) {
            $errors['kategori_id'] = 'kategori_id harus angka';
        }

        if ($errors) {
            jsonError('Validasi gagal', 422, $errors);
        }

        $this->model->update($id, $this->penggunaId, [
            'kategori_id' => ($kategori === null || $kategori === '') ? null : (int) $kategori,
            'judul'       => $judul,
            'deskripsi'   => $deskripsi,
            'prioritas'   => $prioritas,
            'status'      => $status,
            'tenggat'     => $tenggat,
        ]);

        $row = $this->model->getById($id, $this->penggunaId);
        jsonResponse(['success' => true, 'message' => 'Kegiatan berhasil diperbarui', 'data' => $row]);
    }

    // DELETE /api/kegiatan/{id}
    public function destroy(int $id): void
    {
        if (!$this->model->delete($id, $this->penggunaId)) {
            jsonError('Kegiatan tidak ditemukan', 404);
        }
        jsonResponse(['success' => true, 'message' => 'Kegiatan berhasil dihapus']);
    }
}
