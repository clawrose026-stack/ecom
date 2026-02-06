# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register
**POST** `/auth/register`

Create a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  },
  "token": "jwt_token"
}
```

### Login
**POST** `/auth/login`

Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  },
  "token": "jwt_token"
}
```

### Get Current User
**GET** `/auth/me`

Get the currently authenticated user's details.

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

---

## Product Endpoints

### List Products
**GET** `/products`

Retrieve all products with optional filters.

**Query Parameters:**
- `category` - Filter by category ID
- `search` - Search in product name/description
- `featured` - Set to `true` for featured products only
- `minPrice` - Minimum price filter
- `maxPrice` - Maximum price filter

**Response:**
```json
{
  "products": [
    {
      "id": "uuid",
      "name": "Product Name",
      "description": "Product description",
      "price": 99.99,
      "category_id": "category_uuid",
      "category_name": "Category",
      "image_url": "https://example.com/image.jpg",
      "stock": 10,
      "featured": 1
    }
  ],
  "count": 15
}
```

### Get Product Details
**GET** `/products/:id`

Retrieve a single product by ID.

**Response:**
```json
{
  "product": {
    "id": "uuid",
    "name": "Product Name",
    "description": "Product description",
    "price": 99.99,
    "category_id": "category_uuid",
    "category_name": "Category",
    "image_url": "https://example.com/image.jpg",
    "stock": 10,
    "featured": 1
  }
}
```

### Create Product (Admin)
**POST** `/products`

Create a new product. Requires admin authentication.

**Request Body:**
```json
{
  "name": "New Product",
  "description": "Product description",
  "price": 99.99,
  "category_id": "category_uuid",
  "image_url": "https://example.com/image.jpg",
  "stock": 100,
  "featured": false
}
```

### Update Product (Admin)
**PUT** `/products/:id`

Update an existing product. Requires admin authentication.

**Request Body:** (all fields optional)
```json
{
  "name": "Updated Name",
  "price": 89.99,
  "stock": 50
}
```

### Delete Product (Admin)
**DELETE** `/products/:id`

Delete a product. Requires admin authentication.

---

## Cart Endpoints

### Get Cart
**GET** `/cart`

Retrieve current user's cart items.

**Response:**
```json
{
  "items": [
    {
      "id": "cart_item_uuid",
      "product_id": "product_uuid",
      "name": "Product Name",
      "price": 99.99,
      "image_url": "https://example.com/image.jpg",
      "quantity": 2,
      "stock": 10
    }
  ],
  "summary": {
    "totalItems": 2,
    "totalAmount": 199.98
  }
}
```

### Add to Cart
**POST** `/cart`

Add a product to the cart.

**Request Body:**
```json
{
  "product_id": "product_uuid",
  "quantity": 1
}
```

### Update Cart Item
**PUT** `/cart/:id`

Update the quantity of a cart item. Set quantity to 0 to remove.

**Request Body:**
```json
{
  "quantity": 3
}
```

### Remove from Cart
**DELETE** `/cart/:id`

Remove a specific item from the cart.

### Clear Cart
**DELETE** `/cart`

Remove all items from the cart.

---

## Order Endpoints

### Create Order
**POST** `/orders`

Create a new order from cart items.

**Request Body:**
```json
{
  "shipping_address": "123 Main St, City, Country",
  "payment_method": "card"
}
```

**Response:**
```json
{
  "message": "Order created successfully",
  "order": {
    "id": "order_uuid",
    "total_amount": 199.98
  }
}
```

### Get User Orders
**GET** `/orders`

Retrieve all orders for the current user.

**Response:**
```json
{
  "orders": [
    {
      "id": "order_uuid",
      "total_amount": 199.98,
      "status": "pending",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ],
  "count": 5
}
```

### Get Order Details
**GET** `/orders/:id`

Retrieve detailed information about a specific order.

**Response:**
```json
{
  "order": {
    "id": "order_uuid",
    "user_id": "user_uuid",
    "user_name": "John Doe",
    "user_email": "john@example.com",
    "total_amount": 199.98,
    "status": "pending",
    "shipping_address": "123 Main St",
    "payment_method": "card",
    "created_at": "2024-01-01T00:00:00Z",
    "items": [
      {
        "id": "item_uuid",
        "product_id": "product_uuid",
        "product_name": "Product Name",
        "image_url": "https://example.com/image.jpg",
        "quantity": 2,
        "price": 99.99
      }
    ]
  }
}
```

---

## Admin Endpoints

All admin endpoints require admin role authentication.

### Get Dashboard Stats
**GET** `/admin/dashboard`

Retrieve dashboard statistics.

**Response:**
```json
{
  "stats": {
    "totalUsers": 100,
    "totalProducts": 50,
    "totalOrders": 200,
    "totalRevenue": 15000.50
  }
}
```

### Get All Orders
**GET** `/admin/orders`

Retrieve all orders with user information.

### Update Order Status
**PUT** `/admin/orders/:id/status`

Update the status of an order.

**Request Body:**
```json
{
  "status": "shipped"
}
```

Valid statuses: `pending`, `processing`, `shipped`, `delivered`, `cancelled`

### Get Categories
**GET** `/admin/categories`

Retrieve all product categories.

### Create Category
**POST** `/admin/categories`

Create a new category.

**Request Body:**
```json
{
  "name": "Electronics",
  "description": "Electronic devices and accessories",
  "image_url": "https://example.com/category.jpg"
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "message": "Error description"
}
```

Common HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error