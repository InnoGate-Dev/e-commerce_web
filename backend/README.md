# E-Commerce Backend

This is the backend API for an e-commerce platform built with Go. It provides a robust set of RESTful endpoints for managing users, products, categories, quotations, orders, reviews, and customer requirements.

## Tech Stack

- **Language**: Go
- **Web Framework**: Gorilla Mux for routing
- **Database**: PostgreSQL
- **Cache**: Redis
- **Authentication**: JWT (JSON Web Tokens)

## Project Structure

The project follows a clean architecture approach:

```
backend/
├── cmd/
│   └── main.go          # Application entry point
├── internal/
│   ├── config/          # Application configuration
│   ├── domain/          # Domain models and interfaces
│   ├── handlers/        # HTTP handlers
│   ├── middleware/      # HTTP middleware
│   ├── pkg/             # Shared packages
│   ├── repository/      # Data access layer
│   ├── service/         # Business logic
│   └── utils/           # Utility functions
└── README.md            # This file
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create a user
- `GET /api/users/{id}` - Get a user by ID
- `PUT /api/users/{id}` - Update a user
- `DELETE /api/users/{id}` - Delete a user
- `GET /api/users/email` - Get a user by email
- `GET /api/users/role` - Get users by role
- `GET /api/users/stats` - Get user statistics
- `GET /api/users/recent` - Get recently registered users
- `PUT /api/users/{id}/password` - Update a user's password

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create a category
- `GET /api/categories/{id}` - Get a category by ID
- `PUT /api/categories/{id}` - Update a category
- `DELETE /api/categories/{id}` - Delete a category

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create a product
- `GET /api/products/{id}` - Get a product by ID
- `PUT /api/products/{id}` - Update a product
- `DELETE /api/products/{id}` - Delete a product
- `GET /api/sellers/{seller_id}/products` - Get products by seller

### Quotations
- `POST /api/quotations` - Create a quotation
- `GET /api/quotations/{id}` - Get a quotation by ID
- `PUT /api/quotations/{id}` - Update a quotation
- `DELETE /api/quotations/{id}` - Delete a quotation
- `GET /api/quotations/{id}/comments` - Get comments for a quotation
- `POST /api/quotations/{id}/comments` - Add a comment to a quotation
- `GET /api/customer/quotations` - Get quotations for the current customer
- `GET /api/seller/quotations` - Get quotations for the current seller

### Orders
- `POST /api/orders` - Create an order
- `GET /api/orders/{id}` - Get an order by ID
- `PUT /api/orders/{id}/status` - Update an order's status
- `DELETE /api/orders/{id}` - Delete an order
- `GET /api/customer/orders` - Get orders for the current customer
- `GET /api/seller/orders` - Get orders for the current seller

### Reviews
- `GET /api/reviews/{id}` - Get a review by ID
- `PUT /api/reviews/{id}` - Update a review
- `DELETE /api/reviews/{id}` - Delete a review
- `GET /api/products/{product_id}/reviews` - Get reviews for a product
- `POST /api/products/{product_id}/reviews` - Create a review for a product

### Requirements
- `GET /api/requirements` - Get all requirements
- `POST /api/requirements` - Create a requirement
- `GET /api/requirements/{id}` - Get a requirement by ID
- `PUT /api/requirements/{id}` - Update a requirement
- `DELETE /api/requirements/{id}` - Delete a requirement
- `GET /api/customer/requirements` - Get requirements for the current customer

## Getting Started

### Prerequisites
- Go 1.21 or higher
- PostgreSQL 14 or higher
- Redis 6 or higher

### Environment Variables
Create a `.env` file in the root directory with the following variables:

```env
# Server Configuration
SERVER_HOST=localhost
SERVER_PORT=8000
SERVER_MODE=debug
SERVER_READ_TIMEOUT=60
SERVER_WRITE_TIMEOUT=60

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce
DB_USER=postgres
DB_PASSWORD=password
DB_SSL_MODE=disable

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# JWT Configuration
JWT_SECRET=your-secret-key
JWT_EXPIRATION=24h
JWT_REFRESH=168h
```

### Building and Running

1. Clone the repository
   ```bash
   git clone https://github.com/yourusername/e-commerce.git
   cd e-commerce/backend
   ```

2. Install dependencies
   ```bash
   go mod download
   ```

3. Build the application
   ```bash
   go build -o ecommerce ./cmd
   ```

4. Run the application
   ```bash
   ./ecommerce
   ```

Alternatively, you can use `go run`:
   ```bash
   go run cmd/main.go
   ```

### Running with Docker

1. Build the Docker image
   ```bash
   docker build -t ecommerce-backend .
   ```

2. Run the container
   ```bash
   docker run -p 8000:8000 --env-file .env ecommerce-backend
   ```

## License

This project is licensed under the MIT License - see the LICENSE file for details.