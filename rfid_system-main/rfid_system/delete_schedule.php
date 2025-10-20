<?php
include 'db_connect.php';

$id = $_GET['id'];

$sql = "DELETE FROM schedule_tbl WHERE id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo "Schedule deleted successfully!";
} else {
    echo "Error deleting record: " . $conn->error;
}

$stmt->close();
$conn->close();
?>
