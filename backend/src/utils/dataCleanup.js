const db = require('../../config/database');

// Cleanup old sensor data
async function cleanupOldData(daysToKeep = 30) {
  try {
    console.log(`🧹 Cleaning data older than ${daysToKeep} days...`);
    
    const [result] = await db.query(
      'DELETE FROM sensor_data WHERE timestamp < DATE_SUB(NOW(), INTERVAL ? DAY)',
      [daysToKeep]
    );
    
    console.log(`✅ Deleted ${result.affectedRows} old sensor records`);
    
    // Optimize table after deletion
    await db.query('OPTIMIZE TABLE sensor_data');
    
    return result.affectedRows;
  } catch (error) {
    console.error('❌ Cleanup error:', error);
    throw error;
  }
}

// Run cleanup daily
function scheduleCleanup() {
  // Run immediately
  cleanupOldData();
  
  // Then run every 24 hours
  setInterval(() => {
    cleanupOldData();
  }, 24 * 60 * 60 * 1000);
}

module.exports = { cleanupOldData, scheduleCleanup };