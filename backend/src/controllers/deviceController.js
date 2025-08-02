const DeviceModel = require('../models/deviceModel');

class DeviceController {
  // Get all devices
  static async getAllDevices(req, res) {
    try {
      const devices = await DeviceModel.findAll();
      res.json({
        success: true,
        data: devices
      });
    } catch (error) {
      console.error('Get devices error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
      });
    }
  }

  // Get device by ID
  static async getDeviceById(req, res) {
    try {
      const device = await DeviceModel.findByDeviceId(req.params.deviceId);
      if (!device) {
        return res.status(404).json({ 
          success: false, 
          message: 'Device not found' 
        });
      }
      res.json({
        success: true,
        data: device
      });
    } catch (error) {
      console.error('Get device error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
      });
    }
  }

  // Create new device (Admin only)
  static async createDevice(req, res) {
    try {
      const newDevice = await DeviceModel.create(req.body);
      res.status(201).json({
        success: true,
        data: newDevice
      });
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ 
          success: false, 
          message: 'Device ID already exists' 
        });
      }
      console.error('Create device error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
      });
    }
  }

  // Update device (Admin only)
  static async updateDevice(req, res) {
    try {
      const updatedDevice = await DeviceModel.update(req.params.id, req.body);
      if (!updatedDevice) {
        return res.status(404).json({ 
          success: false, 
          message: 'Device not found' 
        });
      }
      res.json({
        success: true,
        data: updatedDevice
      });
    } catch (error) {
      console.error('Update device error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
      });
    }
  }

  // Delete device (Admin only)
  static async deleteDevice(req, res) {
    try {
      const deleted = await DeviceModel.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ 
          success: false, 
          message: 'Device not found' 
        });
      }
      res.json({
        success: true,
        message: 'Device deleted successfully'
      });
    } catch (error) {
      console.error('Delete device error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
      });
    }
  }
}

module.exports = DeviceController;