<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>SnackBazaar - Products</title>
  <link rel="stylesheet" href="styles.css">
  <style>
    body {
      font-family: Arial, sans-serif;
      background: #f9f9f9;
      margin: 0;
      padding: 0;
    }
    h1 {
      text-align: center;
      background: #4CAF50;
      color: white;
      padding: 15px 0;
      margin: 0;
    }
    #productList {
      max-width: 1200px;
      margin: 30px auto;
      padding: 0 20px;
    }
    .category-title {
      font-size: 24px;
      margin-top: 40px;
      color: #333;
      border-bottom: 2px solid #4CAF50;
      padding-bottom: 5px;
    }
    .category-group {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }
    .product-card {
      background: white;
      border-radius: 10px;
      padding: 15px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.1);
      text-align: center;
      transition: transform 0.2s;
    }
    .product-card:hover {
      transform: scale(1.03);
    }
    .product-card img {
      width: 100%;
      height: 160px;
      object-fit: cover;
      border-radius: 10px;
    }
    .product-card h4 {
      margin: 10px 0 5px;
      color: #333;
    }
    .product-card p {
      color: #555;
      margin: 5px 0;
    }
    button {
      background: #4CAF50;
      color: white;
      padding: 8px 12px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      transition: background 0.3s;
    }
    button:hover {
      background: #388E3C;
    }
  </style>
</head>
<body>
  <h1>🥨 SnackBazaar - Our Products</h1>

  <div id="productList">Loading products...</div>

  <script>
    // Fetch products from backend
    fetch('../backend/products.php')
      .then(res => res.json())
      .then(data => {
        const productList = document.getElementById('productList');
        productList.innerHTML = '';

        // Group by category
        const categories = {};
        data.forEach(item => {
          if (!categories[item.category]) categories[item.category] = [];
          categories[item.category].push(item);
        });

        // Display category sections
        for (const [category, items] of Object.entries(categories)) {
          const catTitle = document.createElement('div');
          catTitle.classList.add('category-title');
          catTitle.textContent = category;
          productList.appendChild(catTitle);

          const group = document.createElement('div');
          group.classList.add('category-group');

          items.forEach(item => {
            const card = document.createElement('div');
            card.classList.add('product-card');
            card.innerHTML = `
              <img src="${item.image}" alt="${item.name}">
              <h4>${item.name}</h4>
              <p>₹${item.price}</p>
              <p>${item.description}</p>
              <button onclick="addToCart(${item.id}, '${item.name}', ${item.price})">Add to Cart</button>
            `;
            group.appendChild(card);
          });

          productList.appendChild(group);
        }
      })
      .catch(err => {
        document.getElementById('productList').textContent = '⚠️ Error loading products.';
        console.error(err);
      });

    // Simple add to cart
    function addToCart(id, name, price) {
      let cart = JSON.parse(localStorage.getItem('cart')) || [];
      const existing = cart.find(item => item.id === id);
      if (existing) existing.qty++;
      else cart.push({ id, name, price, qty: 1 });
      localStorage.setItem('cart', JSON.stringify(cart));
      alert(`${name} added to cart!`);
    }
  </script>
</body>
</html>
