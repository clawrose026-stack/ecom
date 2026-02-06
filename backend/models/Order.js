const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../database/db');

class Order {
  static create(orderData) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      const orderId = uuidv4();
      
      db.serialize(() => {
        db.run('BEGIN TRANSACTION');

        // Create order
        db.run(
          `INSERT INTO orders (id, user_id, total_amount, shipping_address, payment_method, status) 
           VALUES (?, ?, ?, ?, ?, ?)`,
          [orderId, orderData.user_id, orderData.total_amount, 
           orderData.shipping_address, orderData.payment_method, 'pending'],
          function(err) {
            if (err) {
              db.run('ROLLBACK');
              reject(err);
              return;
            }

            // Insert order items
            const stmt = db.prepare(
              `INSERT INTO order_items (id, order_id, product_id, quantity, price) VALUES (?, ?, ?, ?, ?)`
            );

            orderData.items.forEach(item => {
              stmt.run([uuidv4(), orderId, item.product_id, item.quantity, item.price]);
            });

            stmt.finalize();

            db.run('COMMIT', (err) => {
              if (err) {
                db.run('ROLLBACK');
                reject(err);
              } else {
                resolve({ id: orderId, ...orderData });
              }
            });
          }
        );
      });
    });
  }

  static findByUser(userId) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      db.all(
        `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
        [userId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  }

  static findAll() {
    return new Promise((resolve, reject) => {
      const db = getDb();
      db.all(
        `SELECT o.*, u.name as user_name, u.email as user_email 
         FROM orders o 
         JOIN users u ON o.user_id = u.id 
         ORDER BY o.created_at DESC`,
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      db.get(
        `SELECT o.*, u.name as user_name, u.email as user_email 
         FROM orders o 
         JOIN users u ON o.user_id = u.id 
         WHERE o.id = ?`,
        [id],
        (err, row) => {
          if (err) {
            reject(err);
            return;
          }

          if (!row) {
            resolve(null);
            return;
          }

          // Get order items
          db.all(
            `SELECT oi.*, p.name as product_name, p.image_url 
             FROM order_items oi 
             JOIN products p ON oi.product_id = p.id 
             WHERE oi.order_id = ?`,
            [id],
            (err, items) => {
              if (err) reject(err);
              else resolve({ ...row, items });
            }
          );
        }
      );
    });
  }

  static updateStatus(id, status) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      db.run(
        `UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [status, id],
        function(err) {
          if (err) reject(err);
          else resolve({ updated: this.changes > 0 });
        }
      );
    });
  }
}

module.exports = Order;