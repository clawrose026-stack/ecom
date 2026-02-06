# E-Commerce Mobile Application

A complete mobile e-commerce application built with React Native (Expo) and Node.js/Express backend.

## Features

- **Authentication System**: User registration/login with JWT tokens
- **Product Catalog**: Browse products with categories, search and filter
- **Shopping Cart**: Add/remove items, update quantities with AsyncStorage persistence
- **Order System**: Checkout flow with order history and status tracking
- **Admin Dashboard**: Web-based admin for managing products and orders

## Tech Stack

### Frontend
- React Native with Expo SDK 50+
- React Navigation (Stack & Tab)
- React Context API for state management
- AsyncStorage for local persistence
- Axios for API calls

### Backend
- Node.js with Express.js
- SQLite database
- JWT authentication
- bcrypt for password hashing
- MVC architecture

## Project Structure

```
ecommerce-app/
├── backend/
│   ├── controllers/    # Business logic
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── middleware/     # Auth middleware
│   ├── database/       # DB config and seed
│   ├── server.js       # Entry point
│   └── .env            # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/ # Reusable components
│   │   ├── screens/    # App screens
│   │   ├── navigation/ # Navigation config
│   │   ├── context/    # Auth & Cart contexts
│   │   ├── api/        # API client
│   │   └── assets/     # Images and fonts
│   ├── App.js          # Entry point
│   └── app.json        # Expo config
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- npm or yarn
- Expo CLI: `npm install -g expo-cli`

### Backend Setup

1. Navigate to the backend directory:
```bash
cd ecommerce-app/backend
```

2. Install dependencies:
```bash
npm install
```

3. Seed the database:
```bash
npm run seed
```

4. Start the server:
```bash
npm start
# or for development with auto-reload:
npm run dev
```

The API will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd ecommerce-app/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Update the API URL in `src/api/client.js` if needed:
```javascript
const API_URL = 'http://YOUR_IP:5000/api';
```

4. Start the Expo app:
```bash
npm start
# or
expo start
```

5. Scan the QR code with Expo Go app on your phone, or press 'i' for iOS simulator / 'a' for Android emulator.

## Default Credentials

### Demo User
- Email: `user@shop.com`
- Password: `user123`

### Admin User
- Email: `admin@shop.com`
- Password: `admin123`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - List all products (supports: category, search, featured filters)
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:id` - Update cart item quantity
- `DELETE /api/cart/:id` - Remove item from cart
- `DELETE /api/cart` - Clear cart

### Orders
- `GET /api/orders` - Get user's orders
- `POST /api/orders` - Create order
- `GET /api/orders/:id` - Get order details

### Admin
- `GET /api/admin/dashboard` - Get dashboard stats
- `GET /api/admin/orders` - Get all orders
- `PUT /api/admin/orders/:id/status` - Update order status
- `GET /api/admin/categories` - Get categories
- `POST /api/admin/categories` - Create category

## Screenshots

The app includes the following screens:
- **Home**: Product grid with search and category filters
- **Product Details**: Full product view with add to cart
- **Cart**: Shopping cart with quantity management
- **Checkout**: Shipping and payment information
- **Orders**: Order history and tracking
- **Profile**: User profile and settings
- **Login/Register**: Authentication screens

## Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=5000
JWT_SECRET=your-super-secret-key
JWT_EXPIRE=7d
NODE_ENV=development
```

## License

MIT