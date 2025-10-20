<?php
// api/login.php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../db_connect.php';

$input = json_decode(file_get_contents('php://input'), true);
if (!$input || empty($input['username']) || !isset($input['password'])) {
    echo json_encode(['success' => false, 'message' => 'Missing credentials']);
    exit;
}
$username = $input['username'];
$password = $input['password'];

// get user row
$stmt = $pdo->prepare("SELECT user_id, user_name, user_password, user_category FROM user_tbl WHERE user_name = :u LIMIT 1");
$stmt->execute(['u' => $username]);
$user = $stmt->fetch();

if (!$user) {
    echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
    exit;
}
$stored = $user['user_password'];

// If password_verify works (means stored is a hash), use it. Otherwise, compare plaintext and rehash into new column if desired.
$ok = false;
if (password_needs_rehash($stored, PASSWORD_DEFAULT) || password_verify($password, $stored)) {
    // if stored is hash and matches
    if (password_verify($password, $stored)) $ok = true;
} else {
    // maybe stored as plain text (legacy)
    if ($password === $stored) {
        $ok = true;
        // rehash and update to secure storage
        $newHash = password_hash($password, PASSWORD_DEFAULT);
        $u = $pdo->prepare("UPDATE user_tbl SET user_password = :h WHERE user_id = :id");
        $u->execute(['h' => $newHash, 'id' => $user['user_id']]);
    }
}

if (!$ok) {
    echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
    exit;
}

$_SESSION['user'] = [
    'id' => (int)$user['user_id'],
    'username' => $user['user_name'],
    'role' => $user['user_category'] ?? 'security'
];

echo json_encode(['success' => true, 'user' => $_SESSION['user']]);
