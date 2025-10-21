<?php
use PHPUnit\Framework\TestCase;

class ProductsTest extends TestCase
{
    private $url = 'http://localhost/snack/backend/products.php';

    public function testGetProducts()
    {
        $response = file_get_contents($this->url);
        $this->assertNotFalse($response, 'Failed to fetch products');

        $products = json_decode($response, true);
        $this->assertIsArray($products, 'Response is not an array');

        foreach ($products as $product) {
            $this->assertArrayHasKey('id', $product);
            $this->assertArrayHasKey('name', $product);
            $this->assertArrayHasKey('category', $product);
            $this->assertArrayHasKey('price', $product);
            $this->assertArrayHasKey('description', $product);
            $this->assertArrayHasKey('image', $product);
        }
    }
}
?>