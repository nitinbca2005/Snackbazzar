<?php
// routes.php

require_once __DIR__ . '/products.php';

// Define the routes
$request_method = $_SERVER['REQUEST_METHOD'];
$request_uri = $_SERVER['REQUEST_URI'];

switch ($request_uri) {
    case '/api/products':
        if ($request_method === 'GET') {
            // Call the products.php logic to fetch products
            include 'products.php';
        } else {
            http_response_code(405);
            echo json_encode(["error" => "Method not allowed"]);
        }
        break;

    default:
        http_response_code(404);
        echo json_encode(["error" => "Not found"]);
        break;
}
?>