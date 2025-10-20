<?php
// api/edit_student.php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../db_connect.php';

$input = json_decode(file_get_contents('php://input'), true);
if (!$input || empty($input['id']) || empty($input['student_number']) || empty($input['full_name'])) {
    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
    exit;
}

$id = (int)$input['id'];
$full = trim($input['full_name']);
$parts = preg_split('/\s+/', $full);
$first = $parts[0] ?? '';
$last = $parts[count($parts)-1] ?? '';
$middle = count($parts) > 2 ? implode(' ', array_slice($parts,1,-1)) : '';

try {
    $stmt = $pdo->prepare("UPDATE student_tbl SET stud_number = :sn, stud_firstname = :fn, stud_middlename = :mn, stud_lastname = :ln, nfc_tag = :tag, stud_email = :em, stud_contact = :ct WHERE stud_id = :id");
    $stmt->execute([
        'sn' => $input['student_number'],
        'fn' => $first,
        'mn' => $middle,
        'ln' => $last,
        'tag' => $input['nfc_tag'] ?? null,
        'em' => $input['stud_email'] ?? null,
        'ct' => $input['stud_contact'] ?? null,
        'id' => $id
    ]);
    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
