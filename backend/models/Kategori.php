<?php
require_once __DIR__ . '/../config/database.php';

class Kategori
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function getAll(int $penggunaId): array
    {
        $sql  = "SELECT * FROM kategori WHERE pengguna_id = :pid ORDER BY created_at DESC";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':pid' => $penggunaId]);
        return $stmt->fetchAll();
    }

    public function getById(int $id, int $penggunaId): ?array
    {
        $sql  = "SELECT * FROM kategori WHERE id = :id AND pengguna_id = :pid";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id, ':pid' => $penggunaId]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function create(int $penggunaId, string $namaKategori, ?string $warna = null): int
    {
        $sql = "INSERT INTO kategori (pengguna_id, nama_kategori, warna)
                VALUES (:pid, :nama, :warna)";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            ':pid'  => $penggunaId,
            ':nama' => $namaKategori,
            ':warna' => $warna,
        ]);
        return (int) $this->db->lastInsertId();
    }

    public function update(int $id, int $penggunaId, string $namaKategori, ?string $warna = null): bool
    {
        $sql = "UPDATE kategori SET
                    nama_kategori = :nama,
                    warna = :warna
                WHERE id = :id AND pengguna_id = :pid";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            ':nama' => $namaKategori,
            ':warna' => $warna,
            ':id' => $id,
            ':pid' => $penggunaId,
        ]);
    }

    public function delete(int $id, int $penggunaId): bool
    {
        $sql  = "DELETE FROM kategori WHERE id = :id AND pengguna_id = :pid";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id, ':pid' => $penggunaId]);
        return $stmt->rowCount() > 0;
    }

    public function namaExists(string $nama, int $penggunaId): bool
    {
        $sql  = "SELECT 1 FROM kategori WHERE nama_kategori = :nama AND pengguna_id = :pid";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':nama' => $nama, ':pid' => $penggunaId]);
        return $stmt->fetch() !== false;
    }

    public function namaExistsExcept(string $nama, int $penggunaId, int $exceptId): bool
    {
        $sql  = "SELECT 1 FROM kategori WHERE nama_kategori = :nama AND pengguna_id = :pid AND id != :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':nama' => $nama, ':pid' => $penggunaId, ':id' => $exceptId]);
        return $stmt->fetch() !== false;
    }
}
