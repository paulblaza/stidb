<?php
// api/get_logs.php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../db_connect.php';

$q = $_GET['q'] ?? null;
$direction = $_GET['direction'] ?? null;
$limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 200;

// Because attendance_tbl doesn't have direction, if you want IN/OUT tracking add a logs table or a direction column.
// For now we return recent attendance entries (date+time). We try to join to student_tbl when att_stud_id is numeric.
$sql = "SELECT a.att_id, a.att_stud_id, a.att_date, a.att_time,
        CASE WHEN a.att_stud_id REGEXP '^[0-9]+$' THEN (SELECT CONCAT(stud_firstname, ' ', IFNULL(stud_middlename,''), ' ', stud_lastname) FROM student_tbl s WHERE s.stud_id = CAST(a.att_stud_id AS UNSIGNED)) ELSE NULL END AS student_name,
        CASE WHEN a.att_stud_id REGEXP '^[0-9]+$' THEN (SELECT stud_number FROM student_tbl s WHERE s.stud_id = CAST(a.att_stud_id AS UNSIGNED)) ELSE a.att_stud_id END AS student_number
        FROM attendance_tbl a";

$conds = [];
$params = [];

if ($q) {
    $conds[] = "(a.att_stud_id LIKE :q OR EXISTS (SELECT 1 FROM student_tbl s WHERE (s.stud_firstname LIKE :q OR s.stud_lastname LIKE :q OR s.stud_number LIKE :q) AND s.stud_id = CAST(a.att_stud_id AS UNSIGNED)))";
    $params['q'] = "%$q%";
}

if ($conds) $sql .= " WHERE " . implode(' AND ', $conds);

$sql .= " ORDER BY a.att_id DESC LIMIT :lim";
$stmt = $pdo->prepare($sql);
foreach ($params as $k => $v) $stmt->bindValue(":$k", $v);
$stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
$stmt->execute();
$rows = $stmt->fetchAll();

$logs = array_map(function($r){
    $timestamp = ($r['att_date'] ?? '') . ' ' . ($r['att_time'] ?? '');
    return [
        'id' => $r['att_id'],
        'student_number' => $r['student_number'],
        'student_name' => $r['student_name'] ?? 'Unknown',
        'device_id' => null,
        'direction' => 'in', // attendance_tbl doesn't store direction; default to 'in' for display
        'timestamp' => $timestamp
    ];
}, $rows);

echo json_encode(['logs' => $logs]);
