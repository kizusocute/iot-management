import io from 'socket.io-client';
import { SOCKET_URL } from '../utils/constants';
import authService from './auth';

class SocketService {
  constructor() {
    this.socket = null;
  }

  connect() {
    const token = authService.getToken();
    if (!token) {
      console.error('No token available for socket connection');
      return;
    }

    this.socket = io(SOCKET_URL, {
      auth: { token }
    });

    this.socket.on('connect', () => {
      console.log('✅ Connected to WebSocket server');
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Disconnected from WebSocket server');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error.message);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  subscribeToDevice(deviceId) {
    if (this.socket) {
      this.socket.emit('subscribe_device', deviceId);
    }
  }

  unsubscribeFromDevice(deviceId) {
    if (this.socket) {
      this.socket.emit('unsubscribe_device', deviceId);
    }
  }

  onSensorData(callback) {
    if (this.socket) {
      this.socket.on('sensor_data', callback);
    }
  }

  onDeviceStatus(callback) {
    if (this.socket) {
      this.socket.on('device_status', callback);
    }
  }

  onControlResponse(callback) {
    if (this.socket) {
      this.socket.on('control_response', callback);
    }
  }

  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }
}

export default new SocketService();