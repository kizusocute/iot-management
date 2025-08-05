// File: esp32/main/main.ino
// ESP32 IoT Device - Optimized Final Version
// DHT11 + MH Light Sensor + 3 LEDs Control via MQTT

#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>
#include <ArduinoJson.h>

// ===== CONFIGURATION - THAY ĐỔI THÔNG TIN NÀY =====
const char* ssid = "Kizu";              // Thay bằng tên WiFi của bạn
const char* password = "0342323090";       // Thay bằng password WiFi
const char* mqtt_server = "192.168.1.4";        // Thay bằng IP máy tính của bạn
const int mqtt_port = 1883;
const char* device_id = "ESP32_001";
// ==================================================

// Pin Definitions
#define DHTPIN 4          // DHT11 data pin
#define DHTTYPE DHT11     // DHT type
#define LIGHT_AO_PIN 34   // MH sensor Analog Output
#define LED1_PIN 25       // Red LED
#define LED2_PIN 26       // Green LED
#define LED3_PIN 27       // Blue LED

// MQTT Topics
String topic_data;
String topic_status;
String topic_control;
String topic_control_response;

// Timing variables
unsigned long lastSensorRead = 0;
unsigned long lastHeartbeat = 0;
const unsigned long SENSOR_INTERVAL = 30000;     // 30 seconds
const unsigned long HEARTBEAT_INTERVAL = 60000;  // 1 minute

// Objects
WiFiClient espClient;
PubSubClient mqtt(espClient);
DHT dht(DHTPIN, DHTTYPE);

// LED States - Global variables to maintain state
bool led1State = false;
bool led2State = false;
bool led3State = false;

// Sensor data cache
float lastTemperature = 0;
float lastHumidity = 0;
int lastLightLevel = 0;

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n=====================================");
  Serial.println("ESP32 IoT Device Starting...");
  Serial.println("=====================================");
  
  // Initialize LED pins
  pinMode(LED1_PIN, OUTPUT);
  pinMode(LED2_PIN, OUTPUT);
  pinMode(LED3_PIN, OUTPUT);
  
  // Ensure all LEDs are OFF initially
  digitalWrite(LED1_PIN, LOW);
  digitalWrite(LED2_PIN, LOW);
  digitalWrite(LED3_PIN, LOW);
  
  // Initialize DHT sensor
  dht.begin();
  delay(2000);
  
  // Setup MQTT topics
  setup_topics();
  
  // Connect to WiFi
  setup_wifi();
  
  // Setup MQTT
  mqtt.setServer(mqtt_server, mqtt_port);
  mqtt.setCallback(mqtt_callback);
  mqtt.setBufferSize(512);
  
  // Connect to MQTT broker
  reconnect_mqtt();
  
  // Send initial device status
  send_device_status("online");
  
  // Read sensors once at startup
  read_sensors();
  
  Serial.println("✅ Setup completed! Device is ready.\n");
}

void loop() {
  // Maintain MQTT connection
  if (!mqtt.connected()) {
    reconnect_mqtt();
  }
  mqtt.loop();
  
  unsigned long now = millis();
  
  // Send sensor data periodically
  if (now - lastSensorRead > SENSOR_INTERVAL) {
    read_and_send_sensors();
    lastSensorRead = now;
  }
  
  // Send heartbeat periodically
  if (now - lastHeartbeat > HEARTBEAT_INTERVAL) {
    send_device_status("online");
    lastHeartbeat = now;
  }
}

void setup_wifi() {
  delay(10);
  Serial.print("\nConnecting to WiFi: ");
  Serial.println(ssid);
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  // Thêm biến đếm thời gian chờ
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 60) { // Chờ tối đa 30 giây
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ WiFi connected!");
    Serial.print("   IP address: ");
    Serial.println(WiFi.localIP());
    Serial.print("   RSSI: ");
    Serial.print(WiFi.RSSI());
    Serial.println(" dBm");
  } else {
    // Thêm phần xử lý khi không kết nối được
    Serial.println("\n❌ WiFi connection failed!");
    sendOfflineStatus(); // Gửi offline status
    delay(1000);
    ESP.restart(); // Restart ESP32
  }
}

void reconnect_mqtt() {
  int attempts = 0; // Thêm biến đếm số lần thử
  
  while (!mqtt.connected() && attempts < 5) { // Thử tối đa 5 lần
    Serial.print("Connecting to MQTT broker at ");
    Serial.print(mqtt_server);
    Serial.print("...");
    
    String clientId = String(device_id) + "-" + String(random(0xffff), HEX);
    
    if (mqtt.connect(clientId.c_str())) {
      Serial.println(" connected!");
      
      // Subscribe to control topic
      mqtt.subscribe(topic_control.c_str());
      Serial.print("   Subscribed to: ");
      Serial.println(topic_control);
      
      // Announce we're online
      send_device_status("online");
      
    } else {
      Serial.print(" failed, rc=");
      Serial.print(mqtt.state());
      Serial.println(" retry in 5s");
      delay(5000);
      attempts++; // Tăng số lần thử
    }
  }
  
  // Nếu sau 5 lần vẫn không kết nối được
  if (!mqtt.connected()) {
    Serial.println("\n❌ MQTT connection failed after 5 attempts!");
    sendOfflineStatus(); // Gửi offline status
    delay(1000);
    ESP.restart(); // Restart ESP32
  }
}

void mqtt_callback(char* topic, byte* payload, unsigned int length) {
  // Convert payload to string
  char message[length + 1];
  memcpy(message, payload, length);
  message[length] = '\0';
  
  Serial.print("\n📨 Message received [");
  Serial.print(topic);
  Serial.print("] ");
  Serial.println(message);
  
  // Handle control messages
  if (String(topic) == topic_control) {
    handle_control_message(message);
  }
}

void handle_control_message(char* payload) {
  StaticJsonDocument<200> doc;
  DeserializationError error = deserializeJson(doc, payload);
  
  if (error) {
    Serial.print("❌ JSON parsing failed: ");
    Serial.println(error.c_str());
    return;
  }
  
  // Update ONLY the LEDs specified in the message
  if (doc.containsKey("led1")) {
    led1State = doc["led1"].as<bool>();
    digitalWrite(LED1_PIN, led1State ? HIGH : LOW);
  }
  
  if (doc.containsKey("led2")) {
    led2State = doc["led2"].as<bool>();
    digitalWrite(LED2_PIN, led2State ? HIGH : LOW);
  }
  
  if (doc.containsKey("led3")) {
    led3State = doc["led3"].as<bool>();
    digitalWrite(LED3_PIN, led3State ? HIGH : LOW);
  }
  
  // Print current LED states
  Serial.println("💡 LED States Updated:");
  Serial.print("   LED1 (Red): ");
  Serial.println(led1State ? "ON" : "OFF");
  Serial.print("   LED2 (Green): ");
  Serial.println(led2State ? "ON" : "OFF");
  Serial.print("   LED3 (Blue): ");
  Serial.println(led3State ? "ON" : "OFF");
  
  // Send response back
  StaticJsonDocument<200> response;
  response["success"] = true;
  response["state"]["led1"] = led1State;
  response["state"]["led2"] = led2State;
  response["state"]["led3"] = led3State;
  
  char buffer[256];
  serializeJson(response, buffer);
  mqtt.publish(topic_control_response.c_str(), buffer);
  
  Serial.println("✅ Control command executed\n");
}

void read_sensors() {
  // Read DHT11
  float h = dht.readHumidity();
  float t = dht.readTemperature();
  
  // Validate DHT readings
  if (!isnan(h) && !isnan(t)) {
    lastHumidity = h;
    lastTemperature = t;
  }
  
  // Read light sensor
  int lightRaw = analogRead(LIGHT_AO_PIN);
  lastLightLevel = map(4095 - lightRaw, 0, 4095, 0, 100);
  lastLightLevel = constrain(lastLightLevel, 0, 100);
}

void read_and_send_sensors() {
  // Read current sensor values
  read_sensors();
  
  // Create JSON payload
  StaticJsonDocument<256> doc;
  doc["temperature"] = round(lastTemperature * 10) / 10.0;
  doc["humidity"] = round(lastHumidity * 10) / 10.0;
  doc["light"] = lastLightLevel;
  doc["timestamp"] = millis();
  
  // Add current LED states to the data
  doc["leds"]["led1"] = led1State;
  doc["leds"]["led2"] = led2State;
  doc["leds"]["led3"] = led3State;
  
  char buffer[512];
  serializeJson(doc, buffer);
  
  // Publish sensor data
  if (mqtt.publish(topic_data.c_str(), buffer)) {
    Serial.print("📊 Sensor data sent - ");
    Serial.print("Temp: ");
    Serial.print(lastTemperature);
    Serial.print("°C, Humidity: ");
    Serial.print(lastHumidity);
    Serial.print("%, Light: ");
    Serial.print(lastLightLevel);
    Serial.println("%");
  } else {
    Serial.println("❌ Failed to send sensor data");
  }
}

void send_device_status(const char* status) {
  StaticJsonDocument<256> doc;
  doc["status"] = status;
  doc["ip"] = WiFi.localIP().toString();
  doc["rssi"] = WiFi.RSSI();
  doc["free_heap"] = ESP.getFreeHeap();
  doc["uptime"] = millis() / 1000; // seconds
  
  // Include current LED states in status
  doc["leds"]["led1"] = led1State;
  doc["leds"]["led2"] = led2State;
  doc["leds"]["led3"] = led3State;
  
  char buffer[512];
  serializeJson(doc, buffer);
  
  if (mqtt.publish(topic_status.c_str(), buffer)) {
    Serial.print("📡 Device status sent: ");
    Serial.println(status);
  }
}

void setup_topics() {
  topic_data = String("iot/devices/") + device_id + "/data";
  topic_status = String("iot/devices/") + device_id + "/status";
  topic_control = String("iot/devices/") + device_id + "/control";
  topic_control_response = String("iot/devices/") + device_id + "/control/response";
}

void sendOfflineStatus() {
  if (mqtt.connected()) {
    StaticJsonDocument<100> doc;
    doc["status"] = "offline";
    
    char buffer[128];
    serializeJson(doc, buffer);
    mqtt.publish(topic_status.c_str(), buffer);
    delay(100); // Give time to send
  }
}