const SensorDataModel = require('../models/sensorDataModel');
const moment = require('moment');

class SensorDataController {
  // Lấy data hiện tại của device
  static async getCurrentData(req, res) {
    try {
      const { deviceId } = req.params;
      const data = await SensorDataModel.getLatest(deviceId);
      
      if (!data) {
        return res.status(404).json({ 
          success: false, 
          message: 'No data found for this device' 
        });
      }

      res.json({
        success: true,
        data: data
      });
    } catch (error) {
      console.error('Get current data error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
      });
    }
  }

  // Lấy lịch sử data
  static async getHistoryData(req, res) {
    try {
      const { deviceId } = req.params;
      const { limit = 100, offset = 0 } = req.query;

      const data = await SensorDataModel.getHistory(
        deviceId, 
        parseInt(limit), 
        parseInt(offset)
      );

      res.json({
        success: true,
        data: data,
        pagination: {
          limit: parseInt(limit),
          offset: parseInt(offset),
          total: data.length
        }
      });
    } catch (error) {
      console.error('Get history data error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
      });
    }
  }

  // Lấy data theo khoảng thời gian
  static async getDataByTimeRange(req, res) {
    try {
      const { deviceId } = req.params;
      const { startTime, endTime } = req.query;

      if (!startTime || !endTime) {
        return res.status(400).json({ 
          success: false, 
          message: 'Start time and end time are required' 
        });
      }

      const data = await SensorDataModel.getByTimeRange(
        deviceId,
        moment(startTime).toDate(),
        moment(endTime).toDate()
      );

      res.json({
        success: true,
        data: data,
        count: data.length
      });
    } catch (error) {
      console.error('Get time range data error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
      });
    }
  }

  // Lấy thống kê
  static async getStatistics(req, res) {
    try {
      const { deviceId } = req.params;
      const { hours = 24 } = req.query;

      const stats = await SensorDataModel.getStatistics(
        deviceId, 
        parseInt(hours)
      );

      res.json({
        success: true,
        data: stats,
        period_hours: parseInt(hours)
      });
    } catch (error) {
      console.error('Get statistics error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
      });
    }
  }
}

module.exports = SensorDataController;