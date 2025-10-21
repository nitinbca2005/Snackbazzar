<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
if (isset($_SESSION['user_id'])) echo json_encode(['logged'=>true,'name'=>$_SESSION['user_name']]);
else echo json_encode(['logged'=>false]);
?>
