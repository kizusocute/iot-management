const mqtt = require('mqtt');
require('dotenv').config();

const options = {
  clientId: process.env.MQTT_CLIENT_ID,
  clean: true,
  connectTimeout: 4000,
  reconnectPeriod: 1000,
};

const client = mqtt.connect(process.env.MQTT_BROKER, options);

client.on('connect', () => {
  console.log('✅ Connected to MQTT Broker');
});

client.on('error', (err) => {
  console.error('❌ MQTT Error:', err);
});

module.exports = client;