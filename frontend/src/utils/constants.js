// API Configuration
export const API_BASE_URL = 'http://localhost:5000/api';
export const SOCKET_URL = 'http://localhost:5000';

// Routes
export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/',
  DEVICES: '/devices',
  DEVICE_DETAIL: '/devices/:deviceId',
  USERS: '/users',
  PROFILE: '/profile'
};

// User Roles
export const ROLES = {
  ADMIN: 'admin',
  USER: 'user'
};

// Device Status
export const DEVICE_STATUS = {
  ONLINE: 'online',
  OFFLINE: 'offline'
};

// Refresh Intervals (ms)
export const REFRESH_INTERVALS = {
  SENSOR_DATA: 30000,  // 30 seconds
  HEARTBEAT: 60000     // 1 minute
};