-- Indexes for better performance
USE iot_management;

-- Index for sensor_data queries
CREATE INDEX IF NOT EXISTS idx_sensor_device_timestamp 
ON sensor_data(device_id, timestamp DESC);

-- Index for device_controls
CREATE INDEX IF NOT EXISTS idx_control_device_timestamp 
ON device_controls(device_id, timestamp DESC);

-- Index for devices status
CREATE INDEX IF NOT EXISTS idx_device_status 
ON devices(status);

-- Analyze tables
ANALYZE TABLE sensor_data;
ANALYZE TABLE device_controls;
ANALYZE TABLE devices;
ANALYZE TABLE users;