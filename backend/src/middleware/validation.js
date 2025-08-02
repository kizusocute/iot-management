const { body, param, validationResult } = require('express-validator');

// Validation rules
const validationRules = {
  // User validation
  createUser: [
    body('username')
      .trim()
      .isLength({ min: 3, max: 50 })
      .withMessage('Username must be between 3 and 50 characters'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('role')
      .optional()
      .isIn(['admin', 'user'])
      .withMessage('Role must be either admin or user')
  ],

  updateUser: [
    body('username')
      .optional()
      .trim()
      .isLength({ min: 3, max: 50 })
      .withMessage('Username must be between 3 and 50 characters'),
    body('password')
      .optional()
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('role')
      .optional()
      .isIn(['admin', 'user'])
      .withMessage('Role must be either admin or user')
  ],

  // Device validation
  createDevice: [
    body('device_id')
      .trim()
      .notEmpty()
      .withMessage('Device ID is required'),
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Device name is required')
  ],

  // Auth validation
  login: [
    body('username')
      .trim()
      .notEmpty()
      .withMessage('Username is required'),
    body('password')
      .notEmpty()
      .withMessage('Password is required')
  ],

  // ID validation
  idParam: [
    param('id')
      .isInt()
      .withMessage('ID must be a number')
  ]
};

// Validation handler
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }
  next();
};

module.exports = {
  validationRules,
  validate
};