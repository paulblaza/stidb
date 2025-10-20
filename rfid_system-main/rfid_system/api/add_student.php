<?php
// api/add_student.php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../db_connect.php';

$input = json_decode(file_get_contents('php://input'), true);
if (!$input || empty($input['student_number']) || empty($input['full_name'])) {
    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
    exit;
}

// Try to split full_name into first/middle/last simply (best-effort)
$full = trim($input['full_name']);
$parts = preg_split('/\s+/', $full);
$first = $parts[0] ?? '';
$last = $parts[count($parts)-1] ?? '';
$middle = count($parts) > 2 ? implode(' ', array_slice($parts,1,-1)) : '';

$student_number = $input['student_number'];
$nfc_tag = $input['nfc_tag'] ?? null;
$stud_email = $input['stud_email'] ?? null;
$stud_contact = $input['stud_contact'] ?? null;

try {
    $stmt = $pdo->prepare("INSERT INTO student_tbl (stud_number, stud_firstname, stud_middlename, stud_lastname, stud_email, stud_contact, nfc_tag)
                           VALUES (:sn, :fn, :mn, :ln, :em, :ct, :tag)");
    $stmt->execute([
        'sn' => $student_number,
        'fn' => $first,
        'mn' => $middle,
        'ln' => $last,
        'em' => $stud_email,
        'ct' => $stud_contact,
        'tag' => $nfc_tag
    ]);
    echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
