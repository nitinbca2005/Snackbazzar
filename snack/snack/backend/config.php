<?php
// Database configuration settings
$host = 'localhost'; // Database host
$dbname = 'snack_db'; // Database name
$username = 'root'; // Database username
$password = ''; // Database password

// Create a new mysqli connection
$conn = new mysqli($host, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
?>