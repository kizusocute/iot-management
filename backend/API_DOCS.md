4.1. API Documentation - backend/API_DOCS.md
markdown# IoT Management System API Documentation

## Base URL
http://localhost:5000/api

## Authentication
All endpoints except login require a Bearer token in the Authorization header:
Authorization: Bearer <your_jwt_token>

## Endpoints

### Authentication

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}

Response:
{
  "success": true,
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "username": "admin",
    "role": "admin"
  }
}
Verify Token
httpGET /auth/verify
Authorization: Bearer <token>

Response:
{
  "success": true,
  "user": {
    "id": 1,
    "username": "admin",
    "role": "admin"
  }
}
Devices
Get All Devices
httpGET /devices
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": [
    {
      "id": 1,
      "device_id": "ESP32_001",
      "name": "Living Room",
      "status": "online",
      "last_seen": "2024-01-15T10:30:00Z"
    }
  ]
}
Get Device by ID
httpGET /devices/:deviceId
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "id": 1,
    "device_id": "ESP32_001",
    "name": "Living Room",
    "status": "online"
  }
}
Sensor Data
Get Current Data
httpGET /data/:deviceId/current
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "temperature": 25.5,
    "humidity": 65,
    "light_level": 75,
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
Get Historical Data
httpGET /data/:deviceId/history?limit=100&offset=0
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": [...],
  "pagination": {
    "limit": 100,
    "offset": 0,
    "total": 100
  }
}
Device Control
Send Control Command
httpPOST /control/:deviceId
Authorization: Bearer <token>
Content-Type: application/json

{
  "led1": true,
  "led2": false,
  "led3": true
}

Response:
{
  "success": true,
  "message": "Control command sent successfully",
  "data": {
    "led1": true,
    "led2": false,
    "led3": true,
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
User Management (Admin Only)
Get All Users
httpGET /users
Authorization: Bearer <admin_token>

Response:
{
  "success": true,
  "data": [...]
}
Create User
httpPOST /users
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "username": "newuser",
  "password": "password123",
  "role": "user"
}
Error Responses
400 Bad Request
json{
  "success": false,
  "errors": [
    {
      "msg": "Username must be between 3 and 50 characters",
      "param": "username"
    }
  ]
}
401 Unauthorized
json{
  "success": false,
  "message": "Access token required"
}
403 Forbidden
json{
  "success": false,
  "message": "Admin access required"
}
429 Too Many Requests
json{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
500 Internal Server Error
json{
  "success": false,
  "message": "Internal server error"
}
WebSocket Events
Connection
javascriptconst socket = io('http://localhost:5000', {
  auth: { token: 'your_jwt_token' }
});
Events
sensor_data
Emitted when new sensor data is available
javascript{
  "device_id": "ESP32_001",
  "data": {
    "temperature": 25.5,
    "humidity": 65,
    "light_level": 75
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
device_status
Emitted when device status changes
javascript{
  "device_id": "ESP32_001",
  "status": "online",
  "timestamp": "2024-01-15T10:30:00Z"
}
control_response
Emitted after control command execution
javascript{
  "device_id": "ESP32_001",
  "success": true,
  "state": {
    "led1": true,
    "led2": false,
    "led3": true
  }
}