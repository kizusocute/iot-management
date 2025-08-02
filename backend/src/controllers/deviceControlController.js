const DeviceControlModel = require('../models/deviceControlModel');
const MQTTService = require('../mqtt/mqttService');
//const socketService = require('../socket/socketService');
const db = require('../../config/database');


class DeviceControlController {
  // Track active users
  static activeUsers = new Map(); // userId -> { username, role, lastActivity }

  // Update user activity
  static updateUserActivity(userId, username, role) {
    this.activeUsers.set(userId, {
      username,
      role,
      lastActivity: Date.now()
    });
    
    // Clean up inactive users (5 minutes)
    for (const [id, user] of this.activeUsers.entries()) {
      if (Date.now() - user.lastActivity > 5 * 60 * 1000) {
        this.activeUsers.delete(id);
      }
    }
  }

  // Check if admin is online
  static hasActiveAdmin() {
    for (const [id, user] of this.activeUsers.entries()) {
      if (user.role === 'admin' && Date.now() - user.lastActivity < 5 * 60 * 1000) {
        return true;
      }
    }
    return false;
  }

  // Send control command
  static async sendControl(req, res) {
    try {
      const { deviceId } = req.params;
      const { led1, led2, led3 } = req.body;
      const userId = req.user.id;
      const userRole = req.user.role;
      const username = req.user.username;

      // Update user activity
      DeviceControlController.updateUserActivity(userId, username, userRole);


      // Check permission
      const hasAdmin = DeviceControlController.hasActiveAdmin();

      const activeUsersCount = DeviceControlController.activeUsers.size;

      // If multiple users and user is not admin, check if admin is online
      if (activeUsersCount > 1 && userRole !== 'admin' && hasAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Only administrators can control devices when admin is online'
        });
      }

      // Send command via MQTT
      const controlData = {
        led1: led1 !== undefined ? led1 : undefined,
        led2: led2 !== undefined ? led2 : undefined,
        led3: led3 !== undefined ? led3 : undefined,
        controlled_by: username,
        timestamp: new Date().toISOString()
      };

      await MQTTService.sendControlCommand(deviceId, controlData);

      // Save to database with user info
      await DeviceControlModel.saveControlState({
        device_id: deviceId,
        led1_status: led1,
        led2_status: led2,
        led3_status: led3,
        updated_by: userId
      });

      // Broadcast control update to all clients
      if (global.io) {
        global.io.emit('control_update', {
          device_id: deviceId,
          controlled_by: username,
          timestamp: new Date()
        });
      }

      res.json({
        success: true,
        message: 'Control command sent successfully',
        data: controlData,
        controlled_by: username
      });
    } catch (error) {
      console.error('Send control error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to send control command' 
      });
    }
  }

  // Get active users endpoint
  static async getActiveUsers(req, res) {
    const activeUsersList = Array.from(DeviceControlController.activeUsers.entries()).map(
      ([id, user]) => ({
        id,
        username: user.username,
        role: user.role,
        lastActivity: new Date(user.lastActivity)
      })
    );

    res.json({
      success: true,
      data: activeUsersList
    });
  }
  // Get control history with user details
  static async getControlHistoryDetailed(req, res) {
    try {
      const { deviceId } = req.params;
      const { limit = 50, offset = 0 } = req.query;
      
      const [history] = await db.query(`
        SELECT 
          dc.*,
          u.username as updated_by_username,
          CASE 
            WHEN dc.led1_status = 1 THEN 'ON' ELSE 'OFF' 
          END as led1_display,
          CASE 
            WHEN dc.led2_status = 1 THEN 'ON' ELSE 'OFF' 
          END as led2_display,
          CASE 
            WHEN dc.led3_status = 1 THEN 'ON' ELSE 'OFF' 
          END as led3_display
        FROM device_controls dc
        LEFT JOIN users u ON dc.updated_by = u.id
        WHERE dc.device_id = ?
        ORDER BY dc.timestamp DESC
        LIMIT ? OFFSET ?
      `, [deviceId, parseInt(limit), parseInt(offset)]);

      res.json({
        success: true,
        data: history,
        pagination: {
          limit: parseInt(limit),
          offset: parseInt(offset),
          total: history.length
        }
      });
    } catch (error) {
      console.error('Get control history error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
      });
    }
  }
  static async getCurrentControl(req, res) {
    try {
      const { deviceId } = req.params;
      const state = await DeviceControlModel.getCurrentState(deviceId);

      res.json({
        success: true,
        data: state || {
          led1_status: false,
          led2_status: false,
          led3_status: false
        }
      });
    } catch (error) {
      console.error('Get control state error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
      });
    }
  }
  static startCleanupInterval() {
    setInterval(() => {
      const now = Date.now();
      for (const [id, user] of this.activeUsers.entries()) {
        // Remove users inactive for more than 5 minutes
        if (now - user.lastActivity > 5 * 60 * 1000) {
          this.activeUsers.delete(id);
          console.log(`Cleaned up inactive user: ${user.username}`);
        }
      }
    }, 60 * 1000); // Run every minute
  }
  static removeActiveUser(userId) {
    if (this.activeUsers && this.activeUsers instanceof Map) {
      const user = this.activeUsers.get(userId);
      if (user) {
        console.log(`Removing user ${user.username} from active users`);
        this.activeUsers.delete(userId);
      }
    }
  }

}

module.exports = DeviceControlController;