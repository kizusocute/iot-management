import api from './api';

const deviceService = {
  // Get all devices
  getAllDevices: async () => {
    const response = await api.get('/devices');
    return response.data;
  },

  // Get device by ID
  getDevice: async (deviceId) => {
    const response = await api.get(`/devices/${deviceId}`);
    return response.data;
  },

  // Get current sensor data
  getCurrentData: async (deviceId) => {
    const response = await api.get(`/data/${deviceId}/current`);
    return response.data;
  },

  // Get historical data
  getHistoryData: async (deviceId, limit = 100) => {
    const response = await api.get(`/data/${deviceId}/history?limit=${limit}`);
    return response.data;
  },

  // Get statistics
  getStatistics: async (deviceId, hours = 24) => {
    const response = await api.get(`/data/${deviceId}/statistics?hours=${hours}`);
    return response.data;
  },

  // Control device
  controlDevice: async (deviceId, controlData) => {
    const response = await api.post(`/control/${deviceId}`, controlData);
    return response.data;
  },

  // Get control state
  getControlState: async (deviceId) => {
    const response = await api.get(`/control/${deviceId}/state`);
    return response.data;
  },
  // Add to src/services/deviceService.js

  // Get control history
  getControlHistory: async (deviceId, limit = 50, offset = 0) => {
    const response = await api.get(`/control/${deviceId}/history?limit=${limit}&offset=${offset}`);
    return response.data;
  },

  // Get active users
  getActiveUsers: async () => {
    const response = await api.get('/control/active-users');
    return response.data;
  }
  
};

export default deviceService;