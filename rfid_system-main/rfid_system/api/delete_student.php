<?php
// api/delete_student.php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../db_connect.php';

$input = json_decode(file_get_contents('php://input'), true);
if (!$input || empty($input['id'])) {
    echo json_encode(['success' => false, 'message' => 'Missing id']);
    exit;
}
$id = (int)$input['id'];

try {
    $stmt = $pdo->prepare("DELETE FROM student_tbl WHERE stud_id = :id");
    $stmt->execute(['id' => $id]);
    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
