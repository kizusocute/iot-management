const mqttClient = require('../../config/mqtt');
const DeviceModel = require('../models/deviceModel');
const SensorDataModel = require('../models/sensorDataModel');
const DeviceControlModel = require('../models/deviceControlModel');

class MQTTService {
  constructor(io) {
    this.io = io;
    this.deviceTimeouts = new Map();
    this.setupMQTTHandlers();
    this.subscribeToTopics();
  }

  // Subscribe to topics
  subscribeToTopics() {
    const topics = [
      'iot/devices/+/data',      // Sensor data từ devices
      'iot/devices/+/status',    // Device status (online/offline)
      'iot/devices/+/control/response' // Response từ device sau khi control
    ];

    topics.forEach(topic => {
      mqttClient.subscribe(topic, (err) => {
        if (err) {
          console.error(`❌ Failed to subscribe to ${topic}:`, err);
        } else {
          console.log(`✅ Subscribed to ${topic}`);
        }
      });
    });
  }

  // Setup MQTT message handlers
  setupMQTTHandlers() {
    mqttClient.on('message', async (topic, message) => {
      try {
        const topicParts = topic.split('/');
        const deviceId = topicParts[2];
        const messageType = topicParts[3];

        console.log(`📨 MQTT Message - Topic: ${topic}, Device: ${deviceId}`);

        switch (messageType) {
          case 'data':
            await this.handleSensorData(deviceId, message);
            break;
          case 'status':
            await this.handleDeviceStatus(deviceId, message);
            break;
          case 'control':
            if (topicParts[4] === 'response') {
              await this.handleControlResponse(deviceId, message);
            }
            break;
          default:
            console.warn(`Unknown message type: ${messageType}`);
        }
      } catch (error) {
        console.error('❌ MQTT message handler error:', error);
      }
    });
  }

  // Xử lý sensor data
  async handleSensorData(deviceId, message) {
    try {
      const data = JSON.parse(message.toString());
      console.log(`📊 Sensor data from ${deviceId}:`, data);

      this.setDeviceTimeout(deviceId);

      // Validate data
      if (!data.temperature || !data.humidity || data.light === undefined) {
        console.error('Invalid sensor data format');
        return;
      }

      // Save to database
      const sensorData = await SensorDataModel.create({
        device_id: deviceId,
        temperature: data.temperature,
        humidity: data.humidity,
        light_level: data.light,
        timestamp: new Date()
      });

      // Update device last_seen
      await DeviceModel.updateStatus(deviceId, 'online');

      // Emit to all connected clients via WebSocket
      this.io.emit('sensor_data', {
        device_id: deviceId,
        data: sensorData,
        timestamp: new Date()
      });

      console.log(`✅ Sensor data saved and broadcasted for ${deviceId}`);
    } catch (error) {
      console.error(`❌ Error handling sensor data for ${deviceId}:`, error);
    }
  }

  // Xử lý device status
  async handleDeviceStatus(deviceId, message) {
    try {
      const data = JSON.parse(message.toString());
      const status = data.status || 'offline';

      console.log(`🟢 Device ${deviceId} is ${status}`);

      // Update database
      await DeviceModel.updateStatus(deviceId, status);

      // Handle online/offline
      if (status === 'online') {
        this.setDeviceTimeout(deviceId);
      } else {
        // Clear timeout if device explicitly goes offline
        if (this.deviceTimeouts.has(deviceId)) {
          clearTimeout(this.deviceTimeouts.get(deviceId));
          this.deviceTimeouts.delete(deviceId);
        }
      }

      // Emit status update
      this.io.emit('device_status', {
        device_id: deviceId,
        status: status,
        timestamp: new Date()
      });
    } catch (error) {
      console.error(`❌ Error handling device status for ${deviceId}:`, error);
    }
  }

  // Xử lý control response
  async handleControlResponse(deviceId, message) {
    try {
      const data = JSON.parse(message.toString());
      console.log(`🎮 Control response from ${deviceId}:`, data);

      // Emit control response to clients
      this.io.emit('control_response', {
        device_id: deviceId,
        success: data.success,
        state: data.state,
        timestamp: new Date()
      });
    } catch (error) {
      console.error(`❌ Error handling control response for ${deviceId}:`, error);
    }
  }

  // Gửi lệnh control đến device
  static sendControlCommand(deviceId, controlData) {
    const topic = `iot/devices/${deviceId}/control`;
    const message = JSON.stringify(controlData);

    return new Promise((resolve, reject) => {
      mqttClient.publish(topic, message, { qos: 1 }, (err) => {
        if (err) {
          console.error(`❌ Failed to send control command to ${deviceId}:`, err);
          reject(err);
        } else {
          console.log(`✅ Control command sent to ${deviceId}:`, controlData);
          resolve();
        }
      });
    });
  }
  // Set device offline after timeout
  setDeviceTimeout(deviceId) {
    // Clear existing timeout
    if (this.deviceTimeouts.has(deviceId)) {
      clearTimeout(this.deviceTimeouts.get(deviceId));
    }

    // Set new timeout (2 minutes)
    const timeout = setTimeout(async () => {
      console.log(`⚠️ Device ${deviceId} timeout - marking as offline`);
      
      // Update database
      await DeviceModel.updateStatus(deviceId, 'offline');
      
      // Emit status update
      this.io.emit('device_status', {
        device_id: deviceId,
        status: 'offline',
        timestamp: new Date()
      });
      
      this.deviceTimeouts.delete(deviceId);
    }, 2 * 60 * 1000); // 2 minutes

    this.deviceTimeouts.set(deviceId, timeout);
  }
}

module.exports = MQTTService;