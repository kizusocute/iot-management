const db = require('../../config/database');
const bcrypt = require('bcrypt');

class UserModel {
  // Tìm user theo username
  static async findByUsername(username) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM users WHERE username = ?',
        [username]
      );
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Tìm user theo ID
  static async findById(id) {
    try {
      const [rows] = await db.query(
        'SELECT id, username, role, created_at FROM users WHERE id = ?',
        [id]
      );
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Tạo user mới
  static async create(userData) {
    try {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const [result] = await db.query(
        'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
        [userData.username, hashedPassword, userData.role || 'user']
      );
      return {
        id: result.insertId,
        username: userData.username,
        role: userData.role || 'user'
      };
    } catch (error) {
      throw error;
    }
  }

  // Lấy tất cả users
  static async findAll() {
    try {
      const [rows] = await db.query(
        'SELECT id, username, role, created_at FROM users ORDER BY created_at DESC'
      );
      return rows;
    } catch (error) {
      throw error;
    }
  }

  // Update user
  static async update(id, userData) {
    try {
      const updates = [];
      const values = [];

      if (userData.username) {
        updates.push('username = ?');
        values.push(userData.username);
      }

      if (userData.password) {
        updates.push('password = ?');
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        values.push(hashedPassword);
      }

      if (userData.role) {
        updates.push('role = ?');
        values.push(userData.role);
      }

      values.push(id);

      await db.query(
        `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
        values
      );

      return await this.findById(id);
    } catch (error) {
      throw error;
    }
  }

  // Delete user
  static async delete(id) {
    try {
      const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  // Verify password
  static async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = UserModel;