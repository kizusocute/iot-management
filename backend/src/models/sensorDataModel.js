const db = require('../../config/database');

class SensorDataModel {
  // Lưu sensor data
  static async create(data) {
    try {
      const [result] = await db.query(
        `INSERT INTO sensor_data (device_id, temperature, humidity, light_level, timestamp) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          data.device_id,
          data.temperature,
          data.humidity,
          data.light_level,
          data.timestamp || new Date()
        ]
      );
      return { id: result.insertId, ...data };
    } catch (error) {
      throw error;
    }
  }

  // Lấy data mới nhất của device
  static async getLatest(deviceId) {
    try {
      const [rows] = await db.query(
        `SELECT * FROM sensor_data 
         WHERE device_id = ? 
         ORDER BY timestamp DESC 
         LIMIT 1`,
        [deviceId]
      );
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Lấy lịch sử data với pagination
  static async getHistory(deviceId, limit = 100, offset = 0) {
    try {
      const [rows] = await db.query(
        `SELECT * FROM sensor_data 
         WHERE device_id = ? 
         ORDER BY timestamp DESC 
         LIMIT ? OFFSET ?`,
        [deviceId, limit, offset]
      );
      return rows;
    } catch (error) {
      throw error;
    }
  }

  // Lấy data trong khoảng thời gian
  static async getByTimeRange(deviceId, startTime, endTime) {
    try {
      const [rows] = await db.query(
        `SELECT * FROM sensor_data 
         WHERE device_id = ? 
         AND timestamp BETWEEN ? AND ?
         ORDER BY timestamp ASC`,
        [deviceId, startTime, endTime]
      );
      return rows;
    } catch (error) {
      throw error;
    }
  }

  // Lấy thống kê
  static async getStatistics(deviceId, hours = 24) {
    try {
      const [rows] = await db.query(
        `SELECT 
          AVG(temperature) as avg_temperature,
          MIN(temperature) as min_temperature,
          MAX(temperature) as max_temperature,
          AVG(humidity) as avg_humidity,
          MIN(humidity) as min_humidity,
          MAX(humidity) as max_humidity,
          AVG(light_level) as avg_light,
          COUNT(*) as total_readings
         FROM sensor_data 
         WHERE device_id = ? 
         AND timestamp > DATE_SUB(NOW(), INTERVAL ? HOUR)`,
        [deviceId, hours]
      );
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Xóa data cũ (để maintenance)
  static async deleteOldData(days = 30) {
    try {
      const [result] = await db.query(
        `DELETE FROM sensor_data 
         WHERE timestamp < DATE_SUB(NOW(), INTERVAL ? DAY)`,
        [days]
      );
      return result.affectedRows;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = SensorDataModel;