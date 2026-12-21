<?php
require_once __DIR__ . '/../models/Kategori.php';
require_once __DIR__ . '/../helpers/response.php';

class KategoriController
{
    private int $penggunaId;
    private string $peran;
    private Kategori $model;

    private const WARNA_VALID = ['purple', 'blue', 'green', 'orange', 'red', 'pink', 'yellow', 'cyan', 'gray'];

    public function __construct(int $penggunaId, string $peran)
    {
        $this->penggunaId = $penggunaId;
        $this->peran = $peran;
        $this->model = new Kategori();
    }

    // GET /api/kategori
    public function index(): void
    {
        $data = $this->model->getAll($this->penggunaId);
        jsonResponse(['success' => true, 'data' => $data]);
    }

    // GET /api/kategori/{id}
    public function show(int $id): void
    {
        $row = $this->model->getById($id, $this->penggunaId);
        if (!$row) {
            jsonError('Kategori tidak ditemukan', 404);
        }
        jsonResponse(['success' => true, 'data' => $row]);
    }

    // POST /api/kategori
    public function store(): void
    {
        $in     = getJsonInput();
        $errors = [];

        // Sanitasi
        $nama  = trim(strip_tags((string) ($in['nama_kategori'] ?? '')));
        $warna = $in['warna'] ?? null;

        // Validasi nama
        if ($nama === '') {
            $errors['nama_kategori'] = 'Nama kategori wajib diisi';
        } elseif (mb_strlen($nama) > 100) {
            $errors['nama_kategori'] = 'Nama kategori maksimal 100 karakter';
        }

        // Validasi warna (opsional)
        if ($warna !== null && $warna !== '') {
            $warna = trim((string) $warna);
            // Cek apakah warna valid (nama atau hex)
            if (!in_array(strtolower($warna), self::WARNA_VALID, true) && !preg_match('/^#[0-9A-Fa-f]{3,6}$/', $warna)) {
                $errors['warna'] = 'Format warna tidak valid (gunakan nama warna atau hex #fff)';
            }
        } else {
            $warna = null;
        }

        // Cek duplikat nama
        if (!$errors && $this->model->namaExists($nama, $this->penggunaId)) {
            jsonError('Kategori dengan nama ini sudah ada', 409);
        }

        if ($errors) {
            jsonError('Validasi gagal', 422, $errors);
        }

        // Simpan ke database
        $id = $this->model->create($this->penggunaId, $nama, $warna);
        $row = $this->model->getById($id, $this->penggunaId);

        jsonResponse(['success' => true, 'message' => 'Kategori berhasil ditambahkan', 'data' => $row], 201);
    }

    // PUT /api/kategori/{id}
    public function update(int $id): void
    {
        $existing = $this->model->getById($id, $this->penggunaId);
        if (!$existing) {
            jsonError('Kategori tidak ditemukan', 404);
        }

        $in     = getJsonInput();
        $errors = [];

        // Field yang tidak dikirim tetap memakai nilai lama
        $nama = array_key_exists('nama_kategori', $in)
            ? trim(strip_tags((string) $in['nama_kategori']))
            : $existing['nama_kategori'];
        $warna = array_key_exists('warna', $in) ? $in['warna'] : $existing['warna'];

        // Validasi nama
        if ($nama === '') {
            $errors['nama_kategori'] = 'Nama kategori wajib diisi';
        } elseif (mb_strlen($nama) > 100) {
            $errors['nama_kategori'] = 'Nama kategori maksimal 100 karakter';
        }

        // Validasi warna
        if ($warna !== null && $warna !== '') {
            $warna = trim((string) $warna);
            if (!in_array(strtolower($warna), self::WARNA_VALID, true) && !preg_match('/^#[0-9A-Fa-f]{3,6}$/', $warna)) {
                $errors['warna'] = 'Format warna tidak valid (gunakan nama warna atau hex #fff)';
            }
        } else {
            $warna = null;
        }

        // Cek duplikat nama (exclude ID sekarang)
        if (!$errors && $nama !== $existing['nama_kategori'] && $this->model->namaExistsExcept($nama, $this->penggunaId, $id)) {
            jsonError('Kategori dengan nama ini sudah ada', 409);
        }

        if ($errors) {
            jsonError('Validasi gagal', 422, $errors);
        }

        $this->model->update($id, $this->penggunaId, $nama, $warna);
        $row = $this->model->getById($id, $this->penggunaId);

        jsonResponse(['success' => true, 'message' => 'Kategori berhasil diperbarui', 'data' => $row]);
    }

    // DELETE /api/kategori/{id}
    public function destroy(int $id): void
    {
        if (!$this->model->delete($id, $this->penggunaId)) {
            jsonError('Kategori tidak ditemukan', 404);
        }
        jsonResponse(['success' => true, 'message' => 'Kategori berhasil dihapus']);
    }
}
