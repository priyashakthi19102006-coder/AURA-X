export const componentLibrary = {
  arduino_uno: {
    label: "Arduino UNO",
    color: "bg-blue-700",
    pins: ["D2", "D9", "D10", "D11", "D13", "5V", "GND"],
  },
  resistor_220: {
    label: "220 ohm Resistor",
    color: "bg-amber-700",
    pins: ["A", "B"],
  },
  led: {
    label: "LED",
    color: "bg-red-700",
    pins: ["ANODE", "CATHODE"],
  },
  ground: {
    label: "GND",
    color: "bg-slate-700",
    pins: ["GND"],
  },
  vcc: {
    label: "VCC",
    color: "bg-emerald-700",
    pins: ["5V"],
  },
  ultrasonic_hcsr04: {
    label: "HC-SR04",
    color: "bg-cyan-700",
    pins: ["VCC", "TRIG", "ECHO", "GND"],
  },
  servo_motor: {
    label: "Servo",
    color: "bg-fuchsia-700",
    pins: ["SIGNAL", "VCC", "GND"],
  },
  ldr: {
    label: "LDR",
    color: "bg-lime-700",
    pins: ["A", "B"],
  },
  temperature_sensor: {
    label: "Temperature Sensor",
    color: "bg-orange-700",
    pins: ["VCC", "DATA", "GND"],
  },
  buzzer: {
    label: "Buzzer",
    color: "bg-violet-700",
    pins: ["POS", "NEG"],
  },
  motor: {
    label: "Motor",
    color: "bg-indigo-700",
    pins: ["A", "B"],
  },
};

const ledCode = `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}`;

const ultrasonicCode = `void setup() {
  Serial.begin(9600);
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
}

void loop() {
  digitalWrite(9, HIGH);
  delay(10);
  digitalWrite(9, LOW);
  Serial.println("Distance:");
  delay(1000);
}`;

const servoCode = `void setup() {
  servo.write(0);
}

void loop() {
  servo.write(0);
  delay(500);
  servo.write(90);
  delay(500);
  servo.write(180);
  delay(500);
}`;

const temperatureCode = `void setup() {
  Serial.begin(9600);
}

void loop() {
  analogRead(0);
  Serial.println("Temperature");
  delay(1000);
}`;

export const simulationConfigs = {
  "led-blinking-robot": {
    type: "arduino_led",
    title: "LED Blinking using Arduino",
    availableComponents: ["arduino_uno", "resistor_220", "led", "ground"],
    starterCode: ledCode,
    supportedCommands: ["pinMode", "digitalWrite", "delay", "Serial.begin", "Serial.print", "Serial.println"],
    requiredComponents: ["arduino_uno", "resistor_220", "led", "ground"],
    requiredConnections: [
      {
        id: "pin13-to-resistor",
        label: "Arduino D13 to resistor",
        from: { type: "arduino_uno", pin: "D13" },
        to: { type: "resistor_220", pin: "*" },
      },
      {
        id: "resistor-to-led",
        label: "Resistor to LED anode",
        from: { type: "resistor_220", pin: "*" },
        to: { type: "led", pin: "ANODE" },
      },
      {
        id: "led-to-ground",
        label: "LED cathode to GND",
        from: { type: "led", pin: "CATHODE" },
        to: { type: "ground", pin: "GND" },
      },
    ],
    invalidConnections: [
      {
        label: "Arduino D13 cannot be connected directly to GND",
        from: { type: "arduino_uno", pin: "D13" },
        to: { type: "ground", pin: "GND" },
      },
    ],
    requiredCodeBehavior: [
      { command: "pinMode", pin: 13, mode: "OUTPUT" },
      { command: "digitalWrite", pin: 13, value: "HIGH" },
      { command: "digitalWrite", pin: 13, value: "LOW" },
      { command: "delay" },
    ],
    expectedOutput: ["LED turns ON when D13 is HIGH", "LED turns OFF when D13 is LOW", "LED blinks repeatedly"],
  },
  "ultrasonic-distance-mapping": {
    type: "ultrasonic_sensor",
    title: "Ultrasonic Distance Sensor",
    availableComponents: ["arduino_uno", "ultrasonic_hcsr04", "vcc", "ground"],
    starterCode: ultrasonicCode,
    supportedCommands: ["pinMode", "digitalWrite", "delay", "Serial.begin", "Serial.print", "Serial.println"],
    requiredComponents: ["arduino_uno", "ultrasonic_hcsr04", "vcc", "ground"],
    requiredConnections: [
      {
        id: "vcc-to-sensor",
        label: "5V supply to HC-SR04 VCC",
        from: { type: "vcc", pin: "5V" },
        to: { type: "ultrasonic_hcsr04", pin: "VCC" },
      },
      {
        id: "sensor-ground",
        label: "HC-SR04 GND to ground",
        from: { type: "ultrasonic_hcsr04", pin: "GND" },
        to: { type: "ground", pin: "GND" },
      },
      {
        id: "trig-pin",
        label: "Arduino D9 to HC-SR04 TRIG",
        from: { type: "arduino_uno", pin: "D9" },
        to: { type: "ultrasonic_hcsr04", pin: "TRIG" },
      },
      {
        id: "echo-pin",
        label: "Arduino D10 to HC-SR04 ECHO",
        from: { type: "arduino_uno", pin: "D10" },
        to: { type: "ultrasonic_hcsr04", pin: "ECHO" },
      },
    ],
    requiredCodeBehavior: [
      { command: "pinMode", pin: 9, mode: "OUTPUT" },
      { command: "pinMode", pin: 10, mode: "INPUT" },
      { command: "Serial.begin" },
    ],
    expectedOutput: ["Distance value updates in centimeters", "Serial monitor prints distance readings"],
  },
  "servo-motor-control": {
    type: "servo_motor",
    title: "Servo Motor Control",
    availableComponents: ["arduino_uno", "servo_motor", "vcc", "ground"],
    starterCode: servoCode,
    supportedCommands: ["servo.write", "delay", "Serial.begin", "Serial.print", "Serial.println"],
    requiredComponents: ["arduino_uno", "servo_motor", "vcc", "ground"],
    requiredConnections: [
      {
        id: "servo-vcc",
        label: "Servo VCC to 5V",
        from: { type: "vcc", pin: "5V" },
        to: { type: "servo_motor", pin: "VCC" },
      },
      {
        id: "servo-ground",
        label: "Servo GND to ground",
        from: { type: "servo_motor", pin: "GND" },
        to: { type: "ground", pin: "GND" },
      },
      {
        id: "servo-signal",
        label: "Arduino D9 to Servo signal",
        from: { type: "arduino_uno", pin: "D9" },
        to: { type: "servo_motor", pin: "SIGNAL" },
      },
    ],
    requiredCodeBehavior: [
      { command: "servo.write" },
    ],
    expectedOutput: ["Servo rotates to commanded angles", "Angle changes are shown visually"],
  },
  "temperature-monitoring": {
    type: "temperature_sensor",
    title: "Temperature Monitoring",
    availableComponents: ["arduino_uno", "temperature_sensor", "vcc", "ground"],
    starterCode: temperatureCode,
    supportedCommands: ["analogRead", "delay", "Serial.begin", "Serial.print", "Serial.println"],
    requiredComponents: ["arduino_uno", "temperature_sensor", "vcc", "ground"],
    requiredConnections: [
      {
        id: "temperature-vcc",
        label: "Temperature sensor VCC to 5V",
        from: { type: "vcc", pin: "5V" },
        to: { type: "temperature_sensor", pin: "VCC" },
      },
      {
        id: "temperature-ground",
        label: "Temperature sensor GND to ground",
        from: { type: "temperature_sensor", pin: "GND" },
        to: { type: "ground", pin: "GND" },
      },
      {
        id: "temperature-data",
        label: "Temperature sensor DATA to Arduino D2",
        from: { type: "temperature_sensor", pin: "DATA" },
        to: { type: "arduino_uno", pin: "D2" },
      },
    ],
    requiredCodeBehavior: [
      { command: "analogRead" },
      { command: "Serial.begin" },
    ],
    expectedOutput: ["Temperature value updates in Celsius", "Serial monitor prints readings"],
  },
};

export function getSimulationConfig(experimentId) {
  return simulationConfigs[experimentId] || null;
}
