# Snack Project

## Overview
The Snack project is a web application that provides a simple interface for displaying and managing products. It consists of a backend API that fetches product data from a database and a frontend that presents this data to users.

## Project Structure
```
snack
├── backend
│   ├── products.php        # Handles fetching product data from the database
│   ├── config.php          # Contains database configuration settings
│   └── routes.php          # Defines API routes for the backend
├── public
│   ├── index.html          # Main HTML page for the frontend
│   ├── js
│   │   └── app.js          # JavaScript code for fetching data and updating UI
│   └── css
│       └── styles.css      # CSS styles for the frontend application
├── tests
│   └── backend
│       └── products.test.php # Tests for the products.php functionality
├── composer.json            # Composer configuration file
├── .gitignore               # Specifies files to ignore in Git
└── README.md                # Project documentation
```

## Setup Instructions
1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd snack
   ```

2. **Install Dependencies**
   Make sure you have Composer installed, then run:
   ```bash
   composer install
   ```

3. **Configure Database**
   Update the `backend/config.php` file with your database connection settings.

4. **Run the Application**
   Use a local server (like XAMPP) to serve the `public` directory. Access the application via `http://localhost/snack/public/index.html`.

## Usage
- The frontend application will fetch product data from the backend API defined in `backend/products.php`.
- Users can view the list of products, which includes details such as name, category, price, description, and image.

## Testing
Run the tests located in `tests/backend/products.test.php` to ensure that the backend functionality is working as expected.

## Contributing
Feel free to submit issues or pull requests for improvements or bug fixes.