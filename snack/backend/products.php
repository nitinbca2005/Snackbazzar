<?php
header("Content-Type: application/json");
ini_set('display_errors', 1);
error_reporting(E_ALL);

// include config - adjust path if config.php is not in same folder
require_once __DIR__ . '/config.php';
// require_once __DIR__ . '/../config.php'; // alternative if config.php is in parent

// verify $conn exists
if (!isset($conn) || !($conn instanceof mysqli)) {
    http_response_code(500);
    echo json_encode(["error" => "DB connection not initialized. Check config.php path and \$conn variable."]);
    exit;
}

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["error" => "DB connect error: " . $conn->connect_error]);
    exit;
}

// Perform query and check for errors
$sql = "SELECT * FROM products";
$result = $conn->query($sql);

if ($result === false) {
    http_response_code(500);
    echo json_encode(["error" => "SQL error: " . $conn->error, "query" => $sql]);
    $conn->close();
    exit;
}

$products = [];
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $products[] = [
            "id" => $row["id"],
            "name" => $row["name"],
            "category" => $row["category"],
            "price" => $row["price"],
            "description" => $row["description"],
            "image" => $row["image"]
        ];
    }
}

echo json_encode($products);
$conn->close();
?>