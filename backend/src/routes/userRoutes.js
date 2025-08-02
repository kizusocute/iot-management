const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { authenticateToken, requireAdmin, requireAdminOrSelf } = require('../middleware/auth');
const { validationRules, validate } = require('../middleware/validation');

// Get all users (Admin only)
router.get('/', 
  authenticateToken, 
  requireAdmin, 
  UserController.getAllUsers
);

// Get user by ID
router.get('/:id', 
  authenticateToken,
  requireAdminOrSelf,
  validationRules.idParam,
  validate,
  UserController.getUserById
);

// Create new user (Admin only)
router.post('/', 
  authenticateToken,
  requireAdmin,
  validationRules.createUser,
  validate,
  UserController.createUser
);

// Update user
router.put('/:id', 
  authenticateToken,
  requireAdminOrSelf,
  validationRules.idParam,
  validationRules.updateUser,
  validate,
  UserController.updateUser
);

// Delete user (Admin only)
router.delete('/:id', 
  authenticateToken,
  requireAdmin,
  validationRules.idParam,
  validate,
  UserController.deleteUser
);

module.exports = router;