<?php
require_once __DIR__ . '/../config/database.php';

class Pengguna
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function getByEmail(string $email): ?array
    {
        $sql  = "SELECT * FROM pengguna WHERE email = :email";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':email' => $email]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function getById(int $id): ?array
    {
        $sql  = "SELECT * FROM pengguna WHERE id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function create(string $nama, string $email, string $password, string $peran = 'user'): int
    {
        $sql = "INSERT INTO pengguna (nama, email, password, peran)
                VALUES (:nama, :email, :password, :peran)";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            ':nama'     => $nama,
            ':email'    => $email,
            ':password' => $password,
            ':peran'    => $peran,
        ]);
        return (int) $this->db->lastInsertId();
    }

    public function emailExists(string $email): bool
    {
        $sql  = "SELECT 1 FROM pengguna WHERE email = :email";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':email' => $email]);
        return $stmt->fetch() !== false;
    }
}
