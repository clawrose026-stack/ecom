const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const { getDb } = require('../database/db');

class User {
  static create(userData) {
    return new Promise(async (resolve, reject) => {
      const db = getDb();
      const id = uuidv4();
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      db.run(
        `INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)`,
        [id, userData.name, userData.email, hashedPassword, userData.role || 'user'],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ id, ...userData, password: undefined });
          }
        }
      );
    });
  }

  static findByEmail(email) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      db.get(
        `SELECT * FROM users WHERE email = ?`,
        [email],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      const db = getDb();
      db.get(
        `SELECT id, name, email, role, created_at FROM users WHERE id = ?`,
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static comparePassword(password, hashedPassword) {
    return bcrypt.compare(password, hashedPassword);
  }
}

module.exports = User;