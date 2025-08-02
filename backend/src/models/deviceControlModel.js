const db = require('../../config/database');

class DeviceControlModel {
  // Lưu trạng thái control
  static async saveControlState(data) {
    try {
      const [result] = await db.query(
        `INSERT INTO device_controls 
         (device_id, led1_status, led2_status, led3_status, updated_by) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          data.device_id,
          data.led1_status || false,
          data.led2_status || false,
          data.led3_status || false,
          data.updated_by
        ]
      );
      return { id: result.insertId, ...data };
    } catch (error) {
      throw error;
    }
  }

  // Lấy trạng thái control hiện tại
  static async getCurrentState(deviceId) {
    try {
      const [rows] = await db.query(
        `SELECT dc.*, u.username as updated_by_username
         FROM device_controls dc
         LEFT JOIN users u ON dc.updated_by = u.id
         WHERE dc.device_id = ? 
         ORDER BY dc.timestamp DESC 
         LIMIT 1`,
        [deviceId]
      );
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Lấy lịch sử control
  static async getControlHistory(deviceId, limit = 50) {
    try {
      const [rows] = await db.query(
        `SELECT dc.*, u.username as updated_by_username
         FROM device_controls dc
         LEFT JOIN users u ON dc.updated_by = u.id
         WHERE dc.device_id = ? 
         ORDER BY dc.timestamp DESC 
         LIMIT ?`,
        [deviceId, limit]
      );
      return rows;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = DeviceControlModel;