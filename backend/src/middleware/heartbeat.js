const DeviceControlController = require('../controllers/deviceControlController');

const heartbeatMiddleware = (req, res, next) => {
  if (req.user) {
    DeviceControlController.updateUserActivity(
      req.user.id,
      req.user.username,
      req.user.role
    );
  }
  next();
};

module.exports = heartbeatMiddleware;