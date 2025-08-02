const express = require('express');
const cors = require('cors');
const http = require('http');
require('dotenv').config();

// Import routes
const authRoutes = require('./src/routes/authRoutes');
const userRoutes = require('./src/routes/userRoutes');
const deviceRoutes = require('./src/routes/deviceRoutes');
const dataRoutes = require('./src/routes/dataRoutes');
const controlRoutes = require('./src/routes/controlRoutes');

const { performHealthCheck } = require('./src/utils/healthCheck');
const DeviceModel = require('./src/models/deviceModel');
const { scheduleCleanup } = require('./src/utils/dataCleanup');
scheduleCleanup();

// Import services
const SocketService = require('./src/socket/socketService');
const MQTTService = require('./src/mqtt/mqttService');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/control', controlRoutes);

const DeviceControlController = require('./src/controllers/deviceControlController');
DeviceControlController.startCleanupInterval();


// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'IoT Management API is healthy',
    services: {
      mqtt: global.mqttClient?.connected || false,
      websocket: true
    },
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!' 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Route not found' 
  });
});

const PORT = process.env.PORT || 5000;

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📡 API endpoints available at http://localhost:${PORT}/api`);
  
  // Initialize Socket.io
  const socketService = new SocketService(server);
  const io = socketService.getIO();
  
  // Initialize MQTT Service
  const mqttService = new MQTTService(io);
  
  // Make MQTT client globally available
  global.mqttClient = require('./config/mqtt');
  checkDeviceStatuses();

  
  console.log('✅ WebSocket and MQTT services initialized');
});




app.get('/api/health/detailed', async (req, res) => {
  const health = await performHealthCheck();
  res.status(health.status === 'healthy' ? 200 : 503).json(health);
});

const checkDeviceStatuses = async () => {
  try {
    const devices = await DeviceModel.findAll();
    for (const device of devices) {
      // Mark all devices as offline on startup
      await DeviceModel.updateStatus(device.device_id, 'offline');
    }
    console.log('✅ Device statuses initialized');
  } catch (error) {
    console.error('Failed to initialize device statuses:', error);
  }
};