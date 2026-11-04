#define AIR_THERMISTOR_PIN 2
#define PLANT_THERMISTOR_PIN 1
#define SOIL_THERMISTOR_PIN 3
#define PHOTOTRANSISTOR_PIN 8

#define AIR_CAPACITOR_PIN 7
#define SOIL_CAPACITOR_PIN 4

#define LED_PIN 21

#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>

#include <Wire.h>
#include <VL53L1X.h>

const char* ssid = "MIT";
const char* password = "hudS#4Zqmm";

int status = WL_IDLE_STATUS;

WiFiClientSecure client;
HTTPClient http_client;

VL53L1X sensor;

void send_post_req(String data) { // has to be json
  int response_code = http_client.POST(data); 
  
  Serial.println(response_code);
}

void setup() {
  Serial.begin(115200);

  delay(1000);

  // connect to wifi + express server
  
  WiFi.begin(ssid, password);
  Serial.print("Connecting to Wi-Fi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("connected to wifi!");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());

  WiFi.setSleep(false);

  client.setInsecure(); 

  http_client.begin(client, "https://xr-tree-spirit-app-2f7mm.ondigitalocean.app/api/receive_sensor_data");
  // http_client.begin(client, "http://10.29.227.231:3000/api/receive_sensor_data");
  http_client.addHeader("Content-Type", "application/json");
  http_client.addHeader("Connection", "keep-alive");

  


  // distance sensor

  // Wire.begin();
  // Wire.setClock(400000);

  // sensor.init();

  // sensor.setTimeout(500);
  // sensor.setDistanceMode(VL53L1X::Long);
  // sensor.setMeasurementTimingBudget(50000);
  // sensor.startContinuous(50);

}



void loop() {
  // in mm
  // uint16_t distance = sensor.read();

  int air_temp_raw = analogRead(AIR_THERMISTOR_PIN); // 12 bits, 0-4095
  int plant_temp_raw = analogRead(PLANT_THERMISTOR_PIN);
  int soil_temp_raw = analogRead(SOIL_THERMISTOR_PIN);
  int light_value_raw = analogRead(PHOTOTRANSISTOR_PIN);

  if (air_temp_raw == 0) return;

  Serial.print("Air: "); 
  Serial.print(air_temp_raw);
  Serial.print(" | Plant: ");
  Serial.print(plant_temp_raw);
  Serial.print(" | Soil: ");
  Serial.print(soil_temp_raw);
  Serial.print(" | Light: ");
  Serial.println(light_value_raw);
  // Serial.print(" | Distance (mm): ");
  // Serial.println(distance);

  String data = "{\"plant_temp\":" + String(plant_temp_raw) + "}";
  send_post_req(data);
}