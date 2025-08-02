const UserModel = require('../models/userModel');
const jwt = require('jsonwebtoken');
const DeviceControlController = require('./deviceControlController');


class AuthController {
  // Login
  static async login(req, res) {
    try {
      const { username, password } = req.body;

      // Find user
      const user = await UserModel.findByUsername(username);
      if (!user) {
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid username or password' 
        });
      }

      // Verify password
      const isValidPassword = await UserModel.verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid username or password' 
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          id: user.id, 
          username: user.username, 
          role: user.role 
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        success: true,
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
      });
    }
  }

  // Verify token
  static async verify(req, res) {
    res.json({
      success: true,
      user: req.user
    });
  }

  // Logout (client-side implementation)
  /*static async logout(req, res) {
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  }*/
  static async logout(req, res) {
    try {
      // Remove user from active users list
      const userId = req.user.id;
      DeviceControlController.removeActiveUser(userId);
      
      console.log(`User ${req.user.username} logged out and removed from active users`);
      
      res.json({
        success: true,
        message: 'Logged out successfully'
      });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Logout failed' 
      });
    }
  }
}

module.exports = AuthController;