const express = require('express');
const router = express.Router();
const DeviceControlController = require('../controllers/deviceControlController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { controlLimiter } = require('../middleware/rateLimiter');
const heartbeatMiddleware = require('../middleware/heartbeat');

router.use(authenticateToken);

router.use(heartbeatMiddleware);

//router.get('/active-users', authenticateToken, DeviceControlController.getActiveUsers);
router.get('/active-users', (req, res) => DeviceControlController.getActiveUsers(req, res));

// Send control command
router.post('/:deviceId', (req, res) => DeviceControlController.sendControl(req, res));
// All routes require authentication


// Send control command (admin only when multiple users online)
//router.post('/:deviceId', DeviceControlController.sendControl);

// Get current control state
router.get('/:deviceId/state', (req, res) => DeviceControlController.getCurrentControl(req, res));

// Get control history
router.get('/:deviceId/history', (req, res) => DeviceControlController.getControlHistoryDetailed(req, res));


module.exports = router;