<?php
include 'db_connect.php';

if (isset($_POST['student_id'], $_POST['student_number'], $_POST['student_name'], $_POST['direction'], $_POST['timestamp'])) {
    $student_id = $_POST['student_id'];
    $student_number = $_POST['student_number'];
    $student_name = $_POST['student_name'];
    $direction = $_POST['direction'];
    $timestamp = $_POST['timestamp'];

    // Save the scan log to database
    $sql = "INSERT INTO schedule_tbl (student_id, student_number, student_name, direction, timestamp)
            VALUES ('$student_id', '$student_number', '$student_name', '$direction', '$timestamp')";

    if ($conn->query($sql) === TRUE) {
        echo "Scan recorded successfully.";
    } else {
        echo "Error: " . $conn->error;
    }
} else {
    echo "Missing parameters.";
}
?>
