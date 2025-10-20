<?php
include 'db_connect.php';

if (isset($_POST['update'])) {
    $id = $_POST['id'];
    $subject = $_POST['subject'];
    $teacher = $_POST['teacher'];
    $day = $_POST['day'];
    $time_start = $_POST['time_start'];
    $time_end = $_POST['time_end'];

    $sql = "UPDATE schedule_tbl 
            SET subject=?, teacher=?, day=?, time_start=?, time_end=? 
            WHERE id=?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("sssssi", $subject, $teacher, $day, $time_start, $time_end, $id);

    if ($stmt->execute()) {
        echo "Schedule updated successfully!";
    } else {
        echo "Error updating record: " . $conn->error;
    }

    $stmt->close();
} else {
    $id = $_GET['id'];
    $result = $conn->query("SELECT * FROM schedule_tbl WHERE id = $id");
    $row = $result->fetch_assoc();
?>
<form method="POST">
  <input type="hidden" name="id" value="<?php echo $row['id']; ?>">
  Subject: <input type="text" name="subject" value="<?php echo $row['subject']; ?>"><br>
  Teacher: <input type="text" name="teacher" value="<?php echo $row['teacher']; ?>"><br>
  Day: <input type="text" name="day" value="<?php echo $row['day']; ?>"><br>
  Start Time: <input type="time" name="time_start" value="<?php echo $row['time_start']; ?>"><br>
  End Time: <input type="time" name="time_end" value="<?php echo $row['time_end']; ?>"><br>
  <button type="submit" name="update">Update</button>
</form>
<?php
}
$conn->close();
?>
