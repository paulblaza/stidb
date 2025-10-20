<?php
// api/do_scan.php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../db_connect.php';

$input = json_decode(file_get_contents('php://input'), true);
if (!$input || empty($input['input']) || empty($input['direction'])) {
    echo json_encode(['success' => false, 'message' => 'Missing parameters']);
    exit;
}
$raw = trim($input['input']);
$direction = ($input['direction'] === 'out') ? 'out' : 'in';
$device_id = $input['device_id'] ?? 'gate-1';

// Try find student by stud_number or nfc_tag
$stmt = $pdo->prepare("SELECT stud_id, stud_number, stud_firstname, stud_middlename, stud_lastname FROM student_tbl WHERE stud_number = :x OR nfc_tag = :x LIMIT 1");
$stmt->execute(['x' => $raw]);
$student = $stmt->fetch();

$stud_id = $student ? $student['stud_id'] : null;
$stud_number = $student ? $student['stud_number'] : $raw;
$stud_name = $student ? trim($student['stud_firstname'] . ' ' . ($student['stud_middlename'] ?? '') . ' ' . $student['stud_lastname']) : 'Unknown';

try {
    // attendance_tbl: att_stud_id (text in dump) and att_date att_time text fields — we store ID if available and date/time separately
    $date = date('Y-m-d');
    $time = date('H:i:s');
    $att_stud_id = $stud_id !== null ? (string)$stud_id : $stud_number; // preserve reference
    $stmtIns = $pdo->prepare("INSERT INTO attendance_tbl (att_stud_id, att_date, att_time) VALUES (:sid, :d, :t)");
    $stmtIns->execute(['sid' => $att_stud_id, 'd' => $date, 't' => $time]);

    // optional: update devices last_seen if devices table exists
    $now = date('Y-m-d H:i:s');
    if ($device_id) {
        $pdo->prepare("UPDATE devices SET last_seen = :ts WHERE id = :id")->execute(['ts' => $now, 'id' => $device_id]);
    }

    echo json_encode(['success' => true, 'log' => [
        'id' => $pdo->lastInsertId(),
        'student_id' => $stud_id,
        'student_number' => $stud_number,
        'student_name' => $stud_name,
        'device_id' => $device_id,
        'direction' => $direction,
        'timestamp' => $date . ' ' . $time
    ]]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
