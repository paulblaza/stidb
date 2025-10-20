<?php
// db_connect.php
declare(strict_types=1);

$DB_HOST = '127.0.0.1';
$DB_NAME = 'smarttap';
$DB_USER = 'your_db_user';
$DB_PASS = 'your_db_password';
$DB_CHAR = 'utf8mb4';

try {
    $dsn = "mysql:host={$DB_HOST};dbname={$DB_NAME};charset={$DB_CHAR}";
    $pdo = new PDO($dsn, $DB_USER, $DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}
