const mqtt = require('mqtt');

// Test publishing sensor data
const testMQTT = () => {
  const client = mqtt.connect('mqtt://localhost:1883');
  const deviceId = 'ESP32_001';

  client.on('connect', () => {
    console.log('✅ Test client connected to MQTT');

    // Publish device online status
    client.publish(
      `iot/devices/${deviceId}/status`,
      JSON.stringify({ status: 'online' })
    );

    // Publish sensor data every 5 seconds
    setInterval(() => {
      const sensorData = {
        temperature: 25 + Math.random() * 5,
        humidity: 60 + Math.random() * 10,
        light: Math.floor(Math.random() * 1024)
      };

      client.publish(
        `iot/devices/${deviceId}/data`,
        JSON.stringify(sensorData)
      );

      console.log('📤 Published:', sensorData);
    }, 5000);

    // Subscribe to control commands
    client.subscribe(`iot/devices/${deviceId}/control`, (err) => {
      if (!err) {
        console.log('✅ Subscribed to control topic');
      }
    });
  });

  // Handle control messages
  client.on('message', (topic, message) => {
    if (topic.includes('/control')) {
      console.log('📥 Control command received:', message.toString());
      
      // Send response
      setTimeout(() => {
        client.publish(
          `iot/devices/${deviceId}/control/response`,
          JSON.stringify({
            success: true,
            state: JSON.parse(message.toString())
          })
        );
      }, 1000);
    }
  });
};

testMQTT();