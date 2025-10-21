<?php
include 'config.php';
$name = $_POST['name'];
$address = $_POST['address'];
$phone = $_POST['phone'];
$total = 500; // example value
$conn->query("INSERT INTO orders (name, address, phone, total) VALUES ('$name','$address','$phone','$total')");
echo "Order Placed Successfully!";
?>
