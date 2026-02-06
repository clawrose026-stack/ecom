const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../database/db');

class Cart {
  static addItem(userId, productId, quantity = 1) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      const id = uuidv4();
      
      // Check if item already exists in cart
      db.get(
        `SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?`,
        [userId, productId],
        (err, row) => {
          if (err) {
            reject(err);
            return;
          }

          if (row) {
            // Update quantity
            db.run(
              `UPDATE cart_items SET quantity = quantity + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
              [quantity, row.id],
              function(err) {
                if (err) reject(err);
                else resolve({ id: row.id, updated: true });
              }
            );
          } else {
            // Insert new item
            db.run(
              `INSERT INTO cart_items (id, user_id, product_id, quantity) VALUES (?, ?, ?, ?)`,
              [id, userId, productId, quantity],
              function(err) {
                if (err) reject(err);
                else resolve({ id, created: true });
              }
            );
          }
        }
      );
    });
  }

  static getItems(userId) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      db.all(
        `SELECT ci.*, p.name, p.price, p.image_url, p.stock 
         FROM cart_items ci 
         JOIN products p ON ci.product_id = p.id 
         WHERE ci.user_id = ?
         ORDER BY ci.created_at DESC`,
        [userId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  }

  static updateQuantity(id, userId, quantity) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      if (quantity <= 0) {
        this.removeItem(id, userId).then(resolve).catch(reject);
      } else {
        db.run(
          `UPDATE cart_items SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?`,
          [quantity, id, userId],
          function(err) {
            if (err) reject(err);
            else resolve({ updated: this.changes > 0 });
          }
        );
      }
    });
  }

  static removeItem(id, userId) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      db.run(
        `DELETE FROM cart_items WHERE id = ? AND user_id = ?`,
        [id, userId],
        function(err) {
          if (err) reject(err);
          else resolve({ deleted: this.changes > 0 });
        }
      );
    });
  }

  static clearCart(userId) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      db.run(
        `DELETE FROM cart_items WHERE user_id = ?`,
        [userId],
        function(err) {
          if (err) reject(err);
          else resolve({ cleared: true });
        }
      );
    });
  }
}

module.exports = Cart;