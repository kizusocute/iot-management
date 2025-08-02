const db = require('../../config/database');

class DeviceModel {
  // Tìm device theo device_id
  static async findByDeviceId(deviceId) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM devices WHERE device_id = ?',
        [deviceId]
      );
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Lấy tất cả devices
  static async findAll() {
    try {
      const [rows] = await db.query(
        'SELECT * FROM devices ORDER BY created_at DESC'
      );
      return rows;
    } catch (error) {
      throw error;
    }
  }

  // Tạo device mới
  static async create(deviceData) {
    try {
      const [result] = await db.query(
        'INSERT INTO devices (device_id, name, type) VALUES (?, ?, ?)',
        [deviceData.device_id, deviceData.name, deviceData.type || 'ESP32']
      );
      return {
        id: result.insertId,
        ...deviceData
      };
    } catch (error) {
      throw error;
    }
  }

  // Update device
  static async update(id, deviceData) {
    try {
      const updates = [];
      const values = [];

      if (deviceData.name) {
        updates.push('name = ?');
        values.push(deviceData.name);
      }

      if (deviceData.status) {
        updates.push('status = ?');
        values.push(deviceData.status);
      }

      if (deviceData.last_seen) {
        updates.push('last_seen = ?');
        values.push(deviceData.last_seen);
      }

      values.push(id);

      await db.query(
        `UPDATE devices SET ${updates.join(', ')} WHERE id = ?`,
        values
      );

      const [rows] = await db.query('SELECT * FROM devices WHERE id = ?', [id]);
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Delete device
  static async delete(id) {
    try {
      const [result] = await db.query('DELETE FROM devices WHERE id = ?', [id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  // Update device status
  static async updateStatus(deviceId, status) {
    try {
      await db.query(
        'UPDATE devices SET status = ?, last_seen = NOW() WHERE device_id = ?',
        [status, deviceId]
      );
      return true;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = DeviceModel;