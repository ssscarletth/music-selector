// Metro ESP32-S3: slider wiper on A0, fixed ends on 3.3V and GND.
void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  analogSetPinAttenuation(A0, ADC_11db);
}

void loop() {
  unsigned long sum = 0;
  for (int sample = 0; sample < 16; sample++) {
    sum += analogRead(A0);
    delay(1);
  }
  const int raw = sum / 16;
  Serial.print("A0=");
  Serial.print(raw);
  Serial.print("  position=");
  Serial.print(map(raw, 0, 4095, 0, 100));
  Serial.println("%");
  delay(100);
}
