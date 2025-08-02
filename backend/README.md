### 4.2. Main README - `README.md`
```markdown
# IoT Management System

A complete IoT device management system with ESP32, featuring real-time monitoring, control, and user management.

## Features

- 🌡️ Real-time sensor monitoring (Temperature, Humidity, Light)
- 💡 Remote LED control
- 👥 User management with role-based access
- 📊 Data visualization with charts
- 🔐 JWT authentication
- 🌐 WebSocket for real-time updates
- 📱 Responsive web interface

## Tech Stack

### Hardware
- ESP32 DevKit
- DHT11 Temperature & Humidity Sensor
- MH Light Sensor Module
- 3x LEDs (Red, Green, Blue)

### Backend
- Node.js & Express.js
- MySQL Database
- MQTT Protocol
- Socket.io WebSocket
- JWT Authentication

### Frontend
- React.js
- Material-UI
- Recharts
- Socket.io Client

## Quick Start

### Prerequisites
- Node.js (v14+)
- MySQL (v5.7+)
- MQTT Broker (Mosquitto)
- Arduino IDE with ESP32 support

### Installation

1. Clone the repository
```bash
git clone https://github.com/yourusername/iot-management.git
cd iot-management