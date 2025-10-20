<?php
// api/get_students.php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../db_connect.php';

$q = $_GET['q'] ?? null;
$id = $_GET['id'] ?? null;

if ($id) {
    $stmt = $pdo->prepare("SELECT stud_id, stud_number, stud_firstname, stud_middlename, stud_lastname, stud_email, stud_contact, stud_guardian, stud_guardian_contact, stud_classification, nfc_tag
                           FROM student_tbl WHERE stud_id = :id LIMIT 1");
    $stmt->execute(['id' => $id]);
    $row = $stmt->fetch();
    if ($row) {
        $row['full_name'] = trim(($row['stud_firstname'] ?? '') . ' ' . ($row['stud_middlename'] ?? '') . ' ' . ($row['stud_lastname'] ?? ''));
    }
    echo json_encode(['students' => $row ? [$row] : []]);
    exit;
}

if ($q) {
    $like = "%$q%";
    $stmt = $pdo->prepare("SELECT stud_id, stud_number, stud_firstname, stud_middlename, stud_lastname, nfc_tag
                           FROM student_tbl
                           WHERE stud_firstname LIKE :q OR stud_lastname LIKE :q OR stud_number LIKE :q OR nfc_tag LIKE :q
                           ORDER BY stud_lastname, stud_firstname LIMIT 500");
    $stmt->execute(['q' => $like]);
} else {
    $stmt = $pdo->query("SELECT stud_id, stud_number, stud_firstname, stud_middlename, stud_lastname, nfc_tag FROM student_tbl ORDER BY stud_lastname, stud_firstname LIMIT 500");
}
$rows = $stmt->fetchAll();
foreach ($rows as &$r) {
    $r['full_name'] = trim(($r['stud_firstname'] ?? '') . ' ' . ($r['stud_middlename'] ?? '') . ' ' . ($r['stud_lastname'] ?? ''));
}
echo json_encode(['students' => $rows]);
