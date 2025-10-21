<?php
// login.php
session_start();
include 'config.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { echo "Method not allowed"; exit; }
$email = trim($_POST['email']);
$pwd = $_POST['password'];
$stmt = $conn->prepare("SELECT id,name,password FROM users WHERE email=?");
$stmt->bind_param("s",$email); $stmt->execute(); $res = $stmt->get_result();
if ($res->num_rows==0) { echo "NOUSER"; exit; }
$row = $res->fetch_assoc();
if (password_verify($pwd, $row['password'])) {
  $_SESSION['user_id'] = $row['id'];
  $_SESSION['user_name'] = $row['name'];
  echo "OK";
} else echo "INVALID";
$stmt->close(); $conn->close();
?>
