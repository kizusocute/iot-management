const express = require('express');
const router = express.Router();
const DeviceController = require('../controllers/deviceController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validationRules, validate } = require('../middleware/validation');

// Get all devices
router.get('/', 
  authenticateToken, 
  DeviceController.getAllDevices
);

// Get device by device ID
router.get('/:deviceId', 
  authenticateToken, 
  DeviceController.getDeviceById
);

// Create new device (Admin only)
router.post('/', 
  authenticateToken,
  requireAdmin,
  validationRules.createDevice,
  validate,
  DeviceController.createDevice
);

// Update device (Admin only)
router.put('/:id', 
  authenticateToken,
  requireAdmin,
  validationRules.idParam,
  validate,
  DeviceController.updateDevice
);

// Delete device (Admin only)
router.delete('/:id', 
  authenticateToken,
  requireAdmin,
  validationRules.idParam,
  validate,
  DeviceController.deleteDevice
);

module.exports = router;