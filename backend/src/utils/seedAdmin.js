const UserModel = require('../models/userModel');

require('dotenv').config();

const seedAdmin = async () => {
  try {
    console.log('🌱 Seeding admin user...');
    
    // Check if admin already exists
    const existingAdmin = await UserModel.findByUsername('admin');
    if (existingAdmin) {
      console.log('❌ Admin user already exists');
      process.exit(0);
    }

    // Create admin user
    const adminData = {
      username: 'admin',
      password: 'admin123',
      role: 'admin'
    };

    const admin = await UserModel.create(adminData);
    console.log('✅ Admin user created successfully:', admin);
    
    // Create demo user
    const userData = {
      username: 'user',
      password: 'user123',
      role: 'user'
    };

    const user = await UserModel.create(userData);
    console.log('✅ Demo user created successfully:', user);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
    process.exit(1);
  }
};

// Import database to establish connection
const db = require('../../config/database');

// Run seed
seedAdmin();