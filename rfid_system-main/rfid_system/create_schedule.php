<?php
include 'db_connect.php';

$subject = $_POST['subject'];
$teacher = $_POST['teacher'];
$day = $_POST['day'];
$time_start = $_POST['time_start'];
$time_end = $_POST['time_end'];

$sql = "INSERT INTO schedule_tbl (subject, teacher, day, time_start, time_end) 
        VALUES (?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param("sssss", $subject, $teacher, $day, $time_start, $time_end);

if ($stmt->execute()) {
    echo "New schedule added successfully!";
} else {
    echo "Error: " . $conn->error;
}

$stmt->close();
$conn->close();
?>
