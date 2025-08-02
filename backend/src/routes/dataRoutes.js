const express = require('express');
const router = express.Router();
const SensorDataController = require('../controllers/sensorDataController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Get current sensor data
router.get('/:deviceId/current', SensorDataController.getCurrentData);

// Get historical data
router.get('/:deviceId/history', SensorDataController.getHistoryData);

// Get data by time range
router.get('/:deviceId/range', SensorDataController.getDataByTimeRange);

// Get statistics
router.get('/:deviceId/statistics', SensorDataController.getStatistics);

module.exports = router;