const db = require('../../config/database');
const mqttClient = require('../../config/mqtt');

async function performHealthCheck() {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      database: 'unknown',
      mqtt: 'unknown',
      memory: 'unknown'
    },
    metrics: {}
  };

  // Check database
  try {
    await db.query('SELECT 1');
    health.services.database = 'healthy';
  } catch (error) {
    health.services.database = 'unhealthy';
    health.status = 'unhealthy';
  }

  // Check MQTT
  health.services.mqtt = mqttClient.connected ? 'healthy' : 'unhealthy';
  if (!mqttClient.connected) health.status = 'unhealthy';

  // Check memory usage
  const memUsage = process.memoryUsage();
  health.metrics.memory = {
    heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024) + ' MB',
    heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024) + ' MB',
    rss: Math.round(memUsage.rss / 1024 / 1024) + ' MB'
  };

  // Check if memory usage is too high (>80%)
  if (memUsage.heapUsed / memUsage.heapTotal > 0.8) {
    health.services.memory = 'warning';
  } else {
    health.services.memory = 'healthy';
  }

  return health;
}

module.exports = { performHealthCheck };