const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../database/db');

class Product {
  static create(productData) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      const id = uuidv4();
      
      db.run(
        `INSERT INTO products (id, name, description, price, category_id, image_url, stock, featured) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, productData.name, productData.description, productData.price, 
         productData.category_id, productData.image_url, productData.stock || 0, 
         productData.featured ? 1 : 0],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ id, ...productData });
          }
        }
      );
    });
  }

  static findAll(filters = {}) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      let query = `
        SELECT p.*, c.name as category_name 
        FROM products p 
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE 1=1
      `;
      const params = [];

      if (filters.category) {
        query += ` AND p.category_id = ?`;
        params.push(filters.category);
      }

      if (filters.featured) {
        query += ` AND p.featured = 1`;
      }

      if (filters.search) {
        query += ` AND (p.name LIKE ? OR p.description LIKE ?)`;
        params.push(`%${filters.search}%`, `%${filters.search}%`);
      }

      if (filters.minPrice) {
        query += ` AND p.price >= ?`;
        params.push(filters.minPrice);
      }

      if (filters.maxPrice) {
        query += ` AND p.price <= ?`;
        params.push(filters.maxPrice);
      }

      query += ` ORDER BY p.created_at DESC`;

      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      db.get(
        `SELECT p.*, c.name as category_name 
         FROM products p 
         LEFT JOIN categories c ON p.category_id = c.id 
         WHERE p.id = ?`,
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static update(id, productData) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      const fields = [];
      const values = [];

      Object.keys(productData).forEach(key => {
        if (productData[key] !== undefined) {
          fields.push(`${key} = ?`);
          values.push(productData[key]);
        }
      });

      fields.push('updated_at = CURRENT_TIMESTAMP');
      values.push(id);

      db.run(
        `UPDATE products SET ${fields.join(', ')} WHERE id = ?`,
        values,
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ id, ...productData });
          }
        }
      );
    });
  }

  static delete(id) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      db.run(`DELETE FROM products WHERE id = ?`, [id], function(err) {
        if (err) reject(err);
        else resolve({ deleted: this.changes > 0 });
      });
    });
  }

  static updateStock(id, quantity) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      db.run(
        `UPDATE products SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [quantity, id],
        function(err) {
          if (err) reject(err);
          else resolve({ updated: this.changes > 0 });
        }
      );
    });
  }
}

module.exports = Product;