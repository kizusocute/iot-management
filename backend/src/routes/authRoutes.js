const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { validationRules, validate } = require('../middleware/validation');
const { authLimiter } = require('../middleware/rateLimiter');
router.post('/login', authLimiter, validationRules.login, validate, AuthController.login);
// Login
router.post('/login', 
  validationRules.login, 
  validate, 
  AuthController.login
);


// Verify token
router.get('/verify', 
  authenticateToken, 
  AuthController.verify
);

// Logout
router.post('/logout', 
  authenticateToken, 
  AuthController.logout
);

module.exports = router;