const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');
const DeviceControlController = require('../controllers/deviceControlController');


class SocketService {
  constructor(server) {
    this.io = socketIO(server, {
      cors: {
        origin: "*", // In production, specify your frontend URL
        methods: ["GET", "POST"]
      }
    });

    this.setupMiddleware();
    this.setupEventHandlers();
  }

  // Authentication middleware for socket
  setupMiddleware() {
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token;
        if (!token) {
          return next(new Error('Authentication error'));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.userId = decoded.id;
        socket.userRole = decoded.role;
        socket.username = decoded.username;
        next();
      } catch (err) {
        next(new Error('Authentication error'));
      }
    });
  }

  // Setup event handlers
  setupEventHandlers() {
    this.io.on('connection', (socket) => {
      console.log(`👤 User connected: ${socket.username} (${socket.userRole})`);

      // Join device rooms
      socket.on('subscribe_device', (deviceId) => {
        socket.join(`device_${deviceId}`);
        console.log(`👥 ${socket.username} subscribed to device ${deviceId}`);
      });

      // Unsubscribe from device
      socket.on('unsubscribe_device', (deviceId) => {
        socket.leave(`device_${deviceId}`);
        console.log(`👤 ${socket.username} unsubscribed from device ${deviceId}`);
      });

      // Handle disconnection
      socket.on('disconnect', () => {
        console.log(`👋 User disconnected: ${socket.username}`);
        // Remove from active users when socket disconnects
        if (socket.userId) {
          DeviceControlController.removeActiveUser(socket.userId);
          console.log(`Removed ${socket.username} from active users due to disconnect`);
        }
      });
    });
  }

  // Get io instance
  getIO() {
    return this.io;
  }
}

module.exports = SocketService;