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

int get_capacitor_time_to_rise(int pin_number) {
  int t;
  int t_max = 2000;

  // set to low
  pinMode(pin_number, OUTPUT);
  digitalWrite(pin_number, LOW);

  // settle
  delayMicroseconds(25);

  // enable pull-up
  pinMode(pin_number, INPUT_PULLUP);

  // measure time to rise
  t = 0;
  while (!digitalRead(pin_number) && t < t_max) {
    t++;
  }
  
  return t;
}

float get_thermistor_temp(int raw_value) {
  const float BETA = 3750.0;       // Beta value from your thermistor datasheet
  const float R0 = 10000.0;        // Resistance of the thermistor at 25 degrees C (10k ohms)
  const float T0 = 298.15;         // 25 degrees C in Kelvin (273.15 + 25)
  const float R_FIXED = 10000.0;   // Value of your fixed resistor (10k ohms)

  if (raw_value <= 0) raw_value = 1;
  if (raw_value >= 4095) raw_value = 4094;

  float Rt = R_FIXED * ((4095.0 / (float) raw_value) - 1.0);

  

  float steinhart;
  steinhart = log(Rt / R0);             // ln(Rt/R0)
  steinhart /= BETA;                   // 1/B * ln(Rt/R0)
  steinhart += 1.0 / T0;               // + (1/T0)
  float tempKelvin = 1.0 / steinhart;  // Invert to get Kelvin

  // 4. Convert to human-readable units
  float tempCelsius = tempKelvin - 273.15;
  float tempFahrenheit = (tempCelsius * 1.8) + 32.0;

  return tempFahrenheit;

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
  float air_temp = get_thermistor_temp(air_temp_raw);

  int plant_temp_raw = analogRead(PLANT_THERMISTOR_PIN);
  float plant_temp = get_thermistor_temp(plant_temp_raw);

  int soil_temp_raw = analogRead(SOIL_THERMISTOR_PIN);
  float soil_temp = get_thermistor_temp(soil_temp_raw);

  int light_value_raw = analogRead(PHOTOTRANSISTOR_PIN);

  int air_capacitor_reading = get_capacitor_time_to_rise(AIR_CAPACITOR_PIN);
  int soil_capacitor_reading = get_capacitor_time_to_rise(SOIL_CAPACITOR_PIN);

  Serial.print("Air: "); 
  Serial.print(air_temp);
  Serial.print(" | Plant: ");
  Serial.print(plant_temp);
  Serial.print(" | Soil: ");
  Serial.print(soil_temp);
  Serial.print(" | Light: ");
  Serial.println(light_value_raw);
  // Serial.print(" | Distance (mm): ");
  // Serial.println(distance);

  String data = "{\"plant_temp\":" + String(plant_temp) + ", \"air_temp\":" + String(air_temp) + ", \"soil_temp\":" + String(soil_temp) + ", \"light_value\":" + String(light_value_raw) + ", \"air_capacitor\":" + String(air_capacitor_reading) + ", \"soil_capacitor\":" + String(soil_capacitor_reading) + "}";
  send_post_req(data);
}