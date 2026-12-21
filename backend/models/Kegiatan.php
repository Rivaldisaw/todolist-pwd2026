<?php
require_once __DIR__ . '/../config/database.php';

class Kegiatan
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function getAll(int $penggunaId): array
    {
        $sql  = "SELECT * FROM kegiatan WHERE pengguna_id = :pid ORDER BY created_at DESC";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':pid' => $penggunaId]);
        return $stmt->fetchAll();
    }

    public function getById(int $id, int $penggunaId): ?array
    {
        $sql  = "SELECT * FROM kegiatan WHERE id = :id AND pengguna_id = :pid";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id, ':pid' => $penggunaId]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function create(int $penggunaId, array $d): int
    {
        $sql = "INSERT INTO kegiatan
                    (pengguna_id, kategori_id, judul, deskripsi, prioritas, status, tenggat)
                VALUES
                    (:pid, :kid, :judul, :deskripsi, :prioritas, :status, :tenggat)";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            ':pid'       => $penggunaId,
            ':kid'       => $d['kategori_id'],
            ':judul'     => $d['judul'],
            ':deskripsi' => $d['deskripsi'],
            ':prioritas' => $d['prioritas'],
            ':status'    => $d['status'],
            ':tenggat'   => $d['tenggat'],
        ]);
        return (int) $this->db->lastInsertId();
    }
        public function update(int $id, int $penggunaId, array $d): bool
    {
        $sql = "UPDATE kegiatan SET
                    kategori_id = :kid,
                    judul       = :judul,
                    deskripsi   = :deskripsi,
                    prioritas   = :prioritas,
                    status      = :status,
                    tenggat     = :tenggat
                WHERE id = :id AND pengguna_id = :pid";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            ':kid'       => $d['kategori_id'],
            ':judul'     => $d['judul'],
            ':deskripsi' => $d['deskripsi'],
            ':prioritas' => $d['prioritas'],
            ':status'    => $d['status'],
            ':tenggat'   => $d['tenggat'],
            ':id'        => $id,
            ':pid'       => $penggunaId,
        ]);
    }

    public function delete(int $id, int $penggunaId): bool
    {
        $sql  = "DELETE FROM kegiatan WHERE id = :id AND pengguna_id = :pid";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id, ':pid' => $penggunaId]);
        return $stmt->rowCount() > 0;
    }
}
