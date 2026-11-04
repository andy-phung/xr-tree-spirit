#define AIR_THERMISTOR_PIN 2
#define PLANT_THERMISTOR_PIN 1
#define SOIL_THERMISTOR_PIN 3
#define PHOTOTRANSISTOR_PIN 8

#define AIR_CAPACITOR_PIN 7
#define SOIL_CAPACITOR_PIN 4

#define LED_PIN 21

#include <WiFi.h>
#include <Wire.h>
#include <VL53L1X.h>

const char* ssid = "shinggibanggibbongbbongbanggi";
const char* password = "jeongcheol";

const float nominal_r = 10000.0; // Thermistor resistance at 25°C (10k)
const float nominal_temp = 25.0;   // Temperature for nominal resistance
const float thermstor_b = 3950.0;       // Beta coefficient of the thermistor
const float other_r = 10000.0;    // Value of the fixed resistor (10k)

VL53L1X sensor;

void setup() {
  Serial.begin(115200);

  delay(1000);
  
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




  // distance sensor

  Wire.begin();
  Wire.setClock(400000);

  sensor.setTimeout(500);
  sensor.setDistanceMode(VL53L1X::Long);
  sensor.setMeasurementTimingBudget(50000);
  sensor.startContinuous(50);


}



void loop() {
  // in mm
  uint16_t distance = sensor.read();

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
  Serial.print(light_value_raw);
  Serial.print(" | Distance (mm): ");
  Serial.println(distance);

  delay(100);
}