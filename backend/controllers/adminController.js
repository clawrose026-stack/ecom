const { getDb } = require('../database/db');
const Order = require('../models/Order');
const Product = require('../models/Product');

exports.getDashboard = async (req, res) => {
  try {
    const db = getDb();
    
    // Get stats
    const stats = await Promise.all([
      new Promise((resolve, reject) => {
        db.get(`SELECT COUNT(*) as count FROM users`, (err, row) => {
          if (err) reject(err);
          else resolve(row.count);
        });
      }),
      new Promise((resolve, reject) => {
        db.get(`SELECT COUNT(*) as count FROM products`, (err, row) => {
          if (err) reject(err);
          else resolve(row.count);
        });
      }),
      new Promise((resolve, reject) => {
        db.get(`SELECT COUNT(*) as count FROM orders`, (err, row) => {
          if (err) reject(err);
          else resolve(row.count);
        });
      }),
      new Promise((resolve, reject) => {
        db.get(`SELECT SUM(total_amount) as total FROM orders`, (err, row) => {
          if (err) reject(err);
          else resolve(row.total || 0);
        });
      })
    ]);

    res.json({
      stats: {
        totalUsers: stats[0],
        totalProducts: stats[1],
        totalOrders: stats[2],
        totalRevenue: parseFloat(stats[3].toFixed(2))
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard', error: error.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.findAll();
    res.json({ orders, count: orders.length });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders', error: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const result = await Order.updateStatus(id, status);
    
    if (!result.updated) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ message: 'Order status updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating order status', error: error.message });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const db = getDb();
    db.all(`SELECT * FROM categories ORDER BY name`, (err, rows) => {
      if (err) throw err;
      res.json({ categories: rows });
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching categories', error: error.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, description, image_url } = req.body;
    const { v4: uuidv4 } = require('uuid');
    const db = getDb();
    
    const id = uuidv4();
    db.run(
      `INSERT INTO categories (id, name, description, image_url) VALUES (?, ?, ?, ?)`,
      [id, name, description, image_url],
      function(err) {
        if (err) {
          res.status(500).json({ message: 'Error creating category', error: err.message });
        } else {
          res.status(201).json({ message: 'Category created', category: { id, name, description, image_url } });
        }
      }
    );
  } catch (error) {
    res.status(500).json({ message: 'Error creating category', error: error.message });
  }
};