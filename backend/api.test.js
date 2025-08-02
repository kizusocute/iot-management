const axios = require('axios');

const API_URL = 'http://localhost:5000/api';
let authToken = '';
let testUserId = '';

// Color codes for console
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m'
};

function log(message, type = 'info') {
  const color = type === 'success' ? colors.green : 
                type === 'error' ? colors.red : 
                colors.yellow;
  console.log(`${color}${message}${colors.reset}`);
}

// Test Authentication
async function testAuth() {
  log('\n=== Testing Authentication ===', 'info');
  
  try {
    // Test login
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      username: 'admin',
      password: 'admin123'
    });
    
    if (loginResponse.data.success) {
      authToken = loginResponse.data.token;
      log('✓ Login successful', 'success');
      
      // Test verify
      const verifyResponse = await axios.get(`${API_URL}/auth/verify`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      
      if (verifyResponse.data.success) {
        log('✓ Token verification successful', 'success');
      }
    }
  } catch (error) {
    log(`✗ Auth test failed: ${error.message}`, 'error');
  }
}

// Test Device APIs
async function testDeviceAPIs() {
  log('\n=== Testing Device APIs ===', 'info');
  
  try {
    // Get all devices
    const devicesResponse = await axios.get(`${API_URL}/devices`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (devicesResponse.data.success) {
      log(`✓ Get devices successful: ${devicesResponse.data.data.length} devices found`, 'success');
      
      // Test get single device
      if (devicesResponse.data.data.length > 0) {
        const deviceId = devicesResponse.data.data[0].device_id;
        const deviceResponse = await axios.get(`${API_URL}/devices/${deviceId}`, {
          headers: { Authorization: `Bearer ${authToken}` }
        });
        
        if (deviceResponse.data.success) {
          log('✓ Get single device successful', 'success');
        }
      }
    }
  } catch (error) {
    log(`✗ Device API test failed: ${error.message}`, 'error');
  }
}

// Test Sensor Data APIs
async function testSensorDataAPIs() {
  log('\n=== Testing Sensor Data APIs ===', 'info');
  
  try {
    const deviceId = 'ESP32_001';
    
    // Get current data
    const currentDataResponse = await axios.get(`${API_URL}/data/${deviceId}/current`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (currentDataResponse.data.success) {
      log('✓ Get current sensor data successful', 'success');
    }
    
    // Get history
    const historyResponse = await axios.get(`${API_URL}/data/${deviceId}/history?limit=10`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (historyResponse.data.success) {
      log(`✓ Get history successful: ${historyResponse.data.data.length} records`, 'success');
    }
    
    // Get statistics
    const statsResponse = await axios.get(`${API_URL}/data/${deviceId}/statistics`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (statsResponse.data.success) {
      log('✓ Get statistics successful', 'success');
    }
  } catch (error) {
    log(`✗ Sensor data API test failed: ${error.message}`, 'error');
  }
}

// Test Control APIs
async function testControlAPIs() {
  log('\n=== Testing Control APIs ===', 'info');
  
  try {
    const deviceId = 'ESP32_001';
    
    // Send control command
    const controlResponse = await axios.post(
      `${API_URL}/control/${deviceId}`,
      { led1: true, led2: false, led3: true },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    if (controlResponse.data.success) {
      log('✓ Control command sent successfully', 'success');
    }
    
    // Get control state
    const stateResponse = await axios.get(`${API_URL}/control/${deviceId}/state`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (stateResponse.data.success) {
      log('✓ Get control state successful', 'success');
    }
  } catch (error) {
    log(`✗ Control API test failed: ${error.message}`, 'error');
  }
}

// Test User Management (Admin only)
async function testUserManagement() {
  log('\n=== Testing User Management ===', 'info');
  
  try {
    // Create test user
    const createResponse = await axios.post(
      `${API_URL}/users`,
      {
        username: 'testuser_' + Date.now(),
        password: 'test123',
        role: 'user'
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    if (createResponse.data.success) {
      testUserId = createResponse.data.data.id;
      log('✓ Create user successful', 'success');
      
      // Delete test user
      const deleteResponse = await axios.delete(`${API_URL}/users/${testUserId}`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      
      if (deleteResponse.data.success) {
        log('✓ Delete user successful', 'success');
      }
    }
  } catch (error) {
    log(`✗ User management test failed: ${error.message}`, 'error');
  }
}

// Run all tests
async function runAllTests() {
  console.log('🚀 Starting API Tests...\n');
  
  await testAuth();
  await testDeviceAPIs();
  await testSensorDataAPIs();
  await testControlAPIs();
  await testUserManagement();
  
  console.log('\n✅ All tests completed!');
}

// Execute tests
runAllTests().catch(console.error);