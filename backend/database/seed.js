const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const db = require('./db');

const seedData = async () => {
  const database = db.getDb();
  
  // Check if data already exists
  const checkData = () => {
    return new Promise((resolve, reject) => {
      database.get('SELECT COUNT(*) as count FROM products', (err, row) => {
        if (err) reject(err);
        else resolve(row.count > 0);
      });
    });
  };

  const hasData = await checkData();
  if (hasData) {
    console.log('Database already seeded');
    return;
  }

  console.log('Seeding database...');

  // Create admin user
  const adminId = uuidv4();
  const adminPassword = await bcrypt.hash('admin123', 10);
  
  database.run(
    `INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)`,
    [adminId, 'Admin User', 'admin@shop.com', adminPassword, 'admin']
  );

  // Create demo user
  const userId = uuidv4();
  const userPassword = await bcrypt.hash('user123', 10);
  
  database.run(
    `INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)`,
    [userId, 'Demo User', 'user@shop.com', userPassword, 'user']
  );

  // Create categories
  const categories = [
    { id: uuidv4(), name: 'Electronics', description: 'Latest gadgets and devices', image_url: 'https://images.unsplash.com/photo-1498049860654-af1a5c5668ba?w=400' },
    { id: uuidv4(), name: 'Clothing', description: 'Fashion for everyone', image_url: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400' },
    { id: uuidv4(), name: 'Home & Garden', description: 'Everything for your home', image_url: 'https://images.unsplash.com/photo-1484154218962-a1c002085d2f?w=400' },
    { id: uuidv4(), name: 'Sports', description: 'Sports equipment and gear', image_url: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400' },
    { id: uuidv4(), name: 'Books', description: 'Books and educational materials', image_url: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400' }
  ];

  categories.forEach(cat => {
    database.run(
      `INSERT INTO categories (id, name, description, image_url) VALUES (?, ?, ?, ?)`,
      [cat.id, cat.name, cat.description, cat.image_url]
    );
  });

  // Create products
  const products = [
    {
      id: uuidv4(),
      name: 'Wireless Bluetooth Headphones',
      description: 'Premium noise-cancelling headphones with 30-hour battery life',
      price: 199.99,
      category_id: categories[0].id,
      image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
      stock: 50,
      featured: 1
    },
    {
      id: uuidv4(),
      name: 'Smart Watch Pro',
      description: 'Fitness tracking, heart rate monitor, GPS enabled smartwatch',
      price: 299.99,
      category_id: categories[0].id,
      image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
      stock: 30,
      featured: 1
    },
    {
      id: uuidv4(),
      name: 'Laptop Stand',
      description: 'Ergonomic aluminum laptop stand, adjustable height',
      price: 49.99,
      category_id: categories[0].id,
      image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400',
      stock: 100,
      featured: 0
    },
    {
      id: uuidv4(),
      name: 'Classic Cotton T-Shirt',
      description: 'Comfortable 100% cotton t-shirt in various colors',
      price: 24.99,
      category_id: categories[1].id,
      image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
      stock: 200,
      featured: 0
    },
    {
      id: uuidv4(),
      name: 'Denim Jeans',
      description: 'Classic fit denim jeans, durable and stylish',
      price: 59.99,
      category_id: categories[1].id,
      image_url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400',
      stock: 75,
      featured: 1
    },
    {
      id: uuidv4(),
      name: 'Running Shoes',
      description: 'Lightweight running shoes with cushioned sole',
      price: 89.99,
      category_id: categories[1].id,
      image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
      stock: 60,
      featured: 1
    },
    {
      id: uuidv4(),
      name: 'Ceramic Coffee Mug Set',
      description: 'Set of 4 beautiful ceramic mugs, microwave safe',
      price: 34.99,
      category_id: categories[2].id,
      image_url: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400',
      stock: 40,
      featured: 0
    },
    {
      id: uuidv4(),
      name: 'Indoor Plant',
      description: 'Low maintenance indoor plant with decorative pot',
      price: 29.99,
      category_id: categories[2].id,
      image_url: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400',
      stock: 25,
      featured: 1
    },
    {
      id: uuidv4(),
      name: 'Yoga Mat',
      description: 'Non-slip exercise yoga mat, 6mm thick',
      price: 39.99,
      category_id: categories[3].id,
      image_url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400',
      stock: 80,
      featured: 0
    },
    {
      id: uuidv4(),
      name: 'Dumbbell Set',
      description: 'Adjustable dumbbell set, 5-25 lbs',
      price: 149.99,
      category_id: categories[3].id,
      image_url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400',
      stock: 20,
      featured: 1
    },
    {
      id: uuidv4(),
      name: 'Basketball',
      description: 'Official size basketball, indoor/outdoor use',
      price: 29.99,
      category_id: categories[3].id,
      image_url: 'https://images.unsplash.com/photo-1519861531473-920026393112?w=400',
      stock: 45,
      featured: 0
    },
    {
      id: uuidv4(),
      name: 'Programming Book Bundle',
      description: 'Collection of 3 bestselling programming books',
      price: 79.99,
      category_id: categories[4].id,
      image_url: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400',
      stock: 30,
      featured: 1
    },
    {
      id: uuidv4(),
      name: 'Notebook Set',
      description: 'Pack of 3 premium notebooks, lined pages',
      price: 19.99,
      category_id: categories[4].id,
      image_url: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400',
      stock: 100,
      featured: 0
    },
    {
      id: uuidv4(),
      name: 'Desk Lamp LED',
      description: 'Modern LED desk lamp with adjustable brightness',
      price: 44.99,
      category_id: categories[2].id,
      image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400',
      stock: 55,
      featured: 0
    },
    {
      id: uuidv4(),
      name: 'Wireless Mouse',
      description: 'Ergonomic wireless mouse with precision tracking',
      price: 34.99,
      category_id: categories[0].id,
      image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400',
      stock: 90,
      featured: 0
    }
  ];

  products.forEach(product => {
    database.run(
      `INSERT INTO products (id, name, description, price, category_id, image_url, stock, featured) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [product.id, product.name, product.description, product.price, product.category_id, 
       product.image_url, product.stock, product.featured]
    );
  });

  console.log('Database seeded successfully!');
  console.log('Admin user: admin@shop.com / admin123');
  console.log('Demo user: user@shop.com / user123');
};

module.exports = { seedData };