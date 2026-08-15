import { useEffect, useMemo, useRef, useState } from "react";
import { askExperimentAI } from "../../../services/aiService";
import { componentLibrary } from "../../../data/virtualLab/simulationConfigs";
import {
  parseArduinoCode,
  validateCodeBehavior,
} from "../../../utils/arduinoInterpreter";

const pinOffsets = {
  arduino_uno: {
    D2: [10, 24],
    D9: [10, 50],
    D10: [10, 76],
    D11: [10, 102],
    D13: [10, 128],
    "5V": [150, 34],
    GND: [150, 122],
  },
  resistor_220: { A: [10, 40], B: [130, 40] },
  led: { ANODE: [16, 72], CATHODE: [104, 72] },
  ground: { GND: [58, 56] },
  vcc: { "5V": [58, 56] },
  ultrasonic_hcsr04: { VCC: [18, 82], TRIG: [58, 82], ECHO: [98, 82], GND: [138, 82] },
  servo_motor: { SIGNAL: [12, 78], VCC: [64, 78], GND: [116, 78] },
  ldr: { A: [12, 42], B: [120, 42] },
  temperature_sensor: { VCC: [16, 68], DATA: [70, 68], GND: [124, 68] },
  buzzer: { POS: [18, 58], NEG: [104, 58] },
  motor: { A: [20, 58], B: [120, 58] },
};

const componentSize = {
  arduino_uno: [170, 160],
  resistor_220: [140, 80],
  led: [120, 100],
  ground: [120, 80],
  vcc: [120, 80],
  ultrasonic_hcsr04: [160, 110],
  servo_motor: [140, 90],
  temperature_sensor: [140, 90],
};

function makeLog(message, level = "info") {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
    message,
    level,
  };
}

function pinKey(endpoint) {
  return `${endpoint.componentId}:${endpoint.pin}`;
}

function sameEndpoint(a, b) {
  return a.componentId === b.componentId && a.pin === b.pin;
}

function matchesEndpoint(endpoint, target, components) {
  const component = components.find((item) => item.id === endpoint.componentId);
  return component?.type === target.type && (target.pin === "*" || endpoint.pin === target.pin);
}

function hasConnection(connections, components, from, to) {
  return connections.some((connection) => {
    const aToB =
      matchesEndpoint(connection.from, from, components) &&
      matchesEndpoint(connection.to, to, components);
    const bToA =
      matchesEndpoint(connection.from, to, components) &&
      matchesEndpoint(connection.to, from, components);
    return aToB || bToA;
  });
}

function getPinPosition(component, pin) {
  const offsets = pinOffsets[component.type] || {};
  const [x, y] = offsets[pin] || [20, 20];
  return { x: component.x + x, y: component.y + y };
}

function initialState(config) {
  return {
    components: [],
    connections: [],
    code: config.starterCode || "",
    running: false,
    paused: false,
    outputs: { ledOn: false, distance: 24.6, servoAngle: 0, temperature: 29.8, serial: "" },
    errors: [],
    sensorValues: { distance: 24.6, temperature: 29.8, humidity: 63, light: 74, motion: false },
    currentStep: "Build circuit",
    completedRequirements: [],
    console: [makeLog("Browser simulation ready. Add components and wire the circuit.")],
    codeAccepted: false,
    practicalComplete: false,
  };
}

function validateCircuit(config, state) {
  const errors = [];
  const completed = [];

  config.requiredComponents.forEach((type) => {
    if (!state.components.some((component) => component.type === type)) {
      errors.push(`${componentLibrary[type]?.label || type} required.`);
    }
  });

  config.invalidConnections?.forEach((rule) => {
    if (hasConnection(state.connections, state.components, rule.from, rule.to)) {
      errors.push(rule.label);
    }
  });

  config.requiredConnections.forEach((rule) => {
    if (hasConnection(state.connections, state.components, rule.from, rule.to)) {
      completed.push(rule.id);
    } else {
      errors.push(`${rule.label} is missing.`);
    }
  });

  return { valid: errors.length === 0, errors, completed };
}

function runCommandEffect(command, config, state, tick) {
  if (config.type === "arduino_led") {
    if (command.command === "digitalWrite" && Number(command.args[0]) === 13) {
      const isHigh = String(command.args[1]).toUpperCase() === "HIGH";
      return {
        outputs: { ...state.outputs, ledOn: isHigh },
        console: [
          makeLog(`D13 = ${isHigh ? "HIGH" : "LOW"}`),
          makeLog(`LED = ${isHigh ? "ON" : "OFF"}`),
        ],
      };
    }
  }

  if (config.type === "ultrasonic_sensor") {
    const nextDistance = Number((24.6 + Math.sin(tick / 2) * 8 + (tick % 3)).toFixed(1));
    if (command.command === "Serial.println" || command.command === "delay") {
      return {
        outputs: { ...state.outputs, distance: nextDistance, serial: `Distance: ${nextDistance} cm` },
        sensorValues: { ...state.sensorValues, distance: nextDistance },
        console: [makeLog(`Distance: ${nextDistance} cm`)],
      };
    }
  }

  if (config.type === "servo_motor" && command.command === "servo.write") {
    const angle = Math.max(0, Math.min(180, Number(command.args[0]) || 0));
    return {
      outputs: { ...state.outputs, servoAngle: angle },
      console: [makeLog(`Servo angle = ${angle} degrees`)],
    };
  }

  if (config.type === "temperature_sensor") {
    const nextTemperature = Number((29.8 + Math.sin(tick / 2) * 4).toFixed(1));
    if (command.command === "analogRead" || command.command === "Serial.println" || command.command === "delay") {
      return {
        outputs: { ...state.outputs, temperature: nextTemperature, serial: `Temperature: ${nextTemperature} C` },
        sensorValues: { ...state.sensorValues, temperature: nextTemperature },
        console: [makeLog(`Temperature: ${nextTemperature} C`)],
      };
    }
  }

  return { outputs: state.outputs, console: [] };
}

function SensorDashboard({ config, state }) {
  if (config.type === "arduino_led") {
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
        <p className="text-sm text-slate-400">LED State</p>
        <div className="mt-3 flex items-center gap-3">
          <span
            className={`h-9 w-9 rounded-full ring-4 ${
              state.outputs.ledOn
                ? "bg-red-400 ring-red-400/30 shadow-[0_0_24px_rgba(248,113,113,0.8)]"
                : "bg-red-950 ring-red-900/40"
            }`}
          />
          <span className="font-semibold">{state.outputs.ledOn ? "ON" : "OFF"}</span>
        </div>
      </div>
    );
  }

  if (config.type === "ultrasonic_sensor") {
    const percent = Math.max(5, Math.min(100, Math.round((state.sensorValues.distance / 50) * 100)));
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
        <p className="text-sm text-slate-400">Distance</p>
        <p className="mt-2 text-3xl font-bold text-cyan-300">{state.sensorValues.distance} cm</p>
        <div className="mt-3 h-3 rounded-full bg-slate-800">
          <div className="h-3 rounded-full bg-cyan-400" style={{ width: `${percent}%` }} />
        </div>
      </div>
    );
  }

  if (config.type === "servo_motor") {
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
        <p className="text-sm text-slate-400">Servo Angle</p>
        <div className="mt-4 flex items-center gap-5">
          <div className="relative h-24 w-24 rounded-full border border-slate-700 bg-slate-950">
            <div
              className="absolute left-1/2 top-1/2 h-1 w-10 origin-left rounded-full bg-fuchsia-300"
              style={{ transform: `rotate(${state.outputs.servoAngle - 90}deg)` }}
            />
          </div>
          <p className="text-3xl font-bold text-fuchsia-300">
            {state.outputs.servoAngle} deg
          </p>
        </div>
      </div>
    );
  }

  if (config.type === "temperature_sensor") {
    const percent = Math.max(5, Math.min(100, Math.round((state.sensorValues.temperature / 45) * 100)));
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
        <p className="text-sm text-slate-400">Temperature</p>
        <p className="mt-2 text-3xl font-bold text-orange-300">
          {state.sensorValues.temperature} C
        </p>
        <div className="mt-3 h-3 rounded-full bg-slate-800">
          <div className="h-3 rounded-full bg-orange-400" style={{ width: `${percent}%` }} />
        </div>
      </div>
    );
  }

  return null;
}

export default function LiveCircuitWorkspace({ experiment, config }) {
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);
  const actionIndexRef = useRef(0);
  const tickRef = useRef(0);
  const dragRef = useRef(null);
  const [state, setState] = useState(() => initialState(config));
  const [selectedPin, setSelectedPin] = useState(null);
  const [aiQuestion, setAiQuestion] = useState("My simulation is not working. What should I fix?");
  const [aiAnswer, setAiAnswer] = useState("");
  const parsedCode = useMemo(
    () => parseArduinoCode(state.code, config.supportedCommands),
    [config.supportedCommands, state.code]
  );
  const status = state.running ? (state.paused ? "PAUSED" : "RUNNING") : "STOPPED";

  useEffect(() => {
    return () => window.clearInterval(intervalRef.current);
  }, []);

  function appendConsole(entries) {
    setState((current) => ({
      ...current,
      console: [...entries, ...current.console].slice(0, 80),
    }));
  }

  function addComponent(type, position = null) {
    const count = state.components.filter((item) => item.type === type).length + 1;
    const nextComponent = {
      id: `${type}-${Date.now()}-${count}`,
      type,
      label: `${componentLibrary[type].label} ${count}`,
      x: position?.x ?? 40 + state.components.length * 24,
      y: position?.y ?? 40 + state.components.length * 22,
    };

    setState((current) => ({
      ...current,
      components: [...current.components, nextComponent],
      errors: [],
      console: [makeLog(`${componentLibrary[type].label} added.`), ...current.console],
    }));
  }

  function createConnection(endpoint) {
    if (!selectedPin) {
      setSelectedPin(endpoint);
      return;
    }

    if (sameEndpoint(selectedPin, endpoint)) {
      setSelectedPin(null);
      return;
    }

    const connectionExists = state.connections.some(
      (connection) =>
        (sameEndpoint(connection.from, selectedPin) && sameEndpoint(connection.to, endpoint)) ||
        (sameEndpoint(connection.from, endpoint) && sameEndpoint(connection.to, selectedPin))
    );

    if (!connectionExists) {
      setState((current) => ({
        ...current,
        connections: [
          ...current.connections,
          { id: `${pinKey(selectedPin)}-${pinKey(endpoint)}`, from: selectedPin, to: endpoint },
        ],
        errors: [],
        console: [makeLog(`Wire created: ${pinKey(selectedPin)} -> ${pinKey(endpoint)}`), ...current.console],
      }));
    }

    setSelectedPin(null);
  }

  function deleteWire(id) {
    setState((current) => ({
      ...current,
      connections: current.connections.filter((connection) => connection.id !== id),
      console: [makeLog("Wire deleted."), ...current.console],
    }));
  }

  function validateAll() {
    const circuitResult = validateCircuit(config, state);
    const codeErrors = validateCodeBehavior(parsedCode, config.requiredCodeBehavior);
    const errors = [...circuitResult.errors, ...codeErrors];

    setState((current) => ({
      ...current,
      errors,
      codeAccepted: codeErrors.length === 0,
      completedRequirements: circuitResult.completed,
      console: [
        makeLog(errors.length ? `Validation failed: ${errors[0]}` : "Circuit valid. Code accepted."),
        ...current.console,
      ],
    }));

    return errors.length === 0;
  }

  function runSimulation() {
    window.clearInterval(intervalRef.current);
    if (!validateAll()) {
      return;
    }

    const loopCommands = parsedCode.loopCommands.length ? parsedCode.loopCommands : parsedCode.setupCommands;
    actionIndexRef.current = 0;
    tickRef.current = 0;
    setState((current) => ({
      ...current,
      running: true,
      paused: false,
      currentStep: "Running simulation",
      console: [
        makeLog("Compiling..."),
        makeLog("Compilation successful"),
        makeLog("Simulation started"),
        ...current.console,
      ],
    }));

    intervalRef.current = window.setInterval(() => {
      setState((current) => {
        if (!current.running || current.paused) {
          return current;
        }

        const command = loopCommands[actionIndexRef.current % loopCommands.length];
        actionIndexRef.current += 1;
        tickRef.current += 1;
        const effect = runCommandEffect(command, config, current, tickRef.current);
        const practicalComplete =
          current.codeAccepted &&
          current.completedRequirements.length === config.requiredConnections.length &&
          tickRef.current >= Math.min(4, loopCommands.length * 2);

        return {
          ...current,
          outputs: effect.outputs,
          sensorValues: effect.sensorValues || current.sensorValues,
          practicalComplete,
          currentStep: practicalComplete ? "Practical completed" : current.currentStep,
          console: [...effect.console, ...current.console].slice(0, 80),
        };
      });
    }, config.type === "arduino_led" || config.type === "servo_motor" ? 700 : 1000);
  }

  function pauseSimulation() {
    setState((current) => ({
      ...current,
      paused: true,
      console: [makeLog("Simulation paused."), ...current.console],
    }));
  }

  function resumeSimulation() {
    setState((current) => ({
      ...current,
      paused: false,
      running: true,
      console: [makeLog("Simulation resumed."), ...current.console],
    }));
  }

  function stopSimulation() {
    window.clearInterval(intervalRef.current);
    setState((current) => ({
      ...current,
      running: false,
      paused: false,
      outputs: { ...current.outputs, ledOn: false, servoAngle: 0 },
      console: [makeLog("Simulation stopped."), ...current.console],
    }));
  }

  function resetSimulation() {
    window.clearInterval(intervalRef.current);
    setSelectedPin(null);
    setAiAnswer("");
    setState(initialState(config));
  }

  async function askAuraX() {
    const payload = {
      experiment: experiment.title,
      currentStep: state.currentStep,
      components: state.components,
      connections: state.connections,
      code: state.code,
      errors: state.errors,
      simulationState: {
        running: state.running,
        paused: state.paused,
        outputs: state.outputs,
        sensorValues: state.sensorValues,
        completedRequirements: state.completedRequirements,
      },
    };

    setAiAnswer("Asking AURA X...");

    try {
      const answer = await askExperimentAI(aiQuestion, payload, []);
      setAiAnswer(answer);
    } catch {
      const firstError = state.errors[0] || "Run validation first so AURA X can inspect the current issue.";
      setAiAnswer(`AURA X could not be reached. Local diagnostic: ${firstError}`);
    }
  }

  function onDrop(event) {
    event.preventDefault();
    const type = event.dataTransfer.getData("component/type");
    if (!type || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    addComponent(type, { x: event.clientX - rect.left - 60, y: event.clientY - rect.top - 35 });
  }

  function startMove(event, componentId) {
    if (event.target.dataset.pin === "true") return;
    const component = state.components.find((item) => item.id === componentId);
    if (!component || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    dragRef.current = {
      componentId,
      offsetX: event.clientX - rect.left - component.x,
      offsetY: event.clientY - rect.top - component.y,
    };
  }

  function moveComponent(event) {
    if (!dragRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const nextX = event.clientX - rect.left - dragRef.current.offsetX;
    const nextY = event.clientY - rect.top - dragRef.current.offsetY;

    setState((current) => ({
      ...current,
      components: current.components.map((component) =>
        component.id === dragRef.current.componentId
          ? { ...component, x: Math.max(4, nextX), y: Math.max(4, nextY) }
          : component
      ),
    }));
  }

  function stopMove() {
    dragRef.current = null;
  }

  return (
    <div className="space-y-4">
      <header className="border-b border-slate-700 pb-5">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
          Browser Simulation
        </p>
        <h2 className="mt-2 text-3xl font-bold">{config.title}</h2>
        <p className="mt-2 text-slate-300">
          Add components, connect real virtual wires, run supported Arduino-style code, and validate the practical.
        </p>
      </header>

      <div className="grid gap-4 xl:grid-cols-[220px_1fr_360px]">
        <aside className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
          <h3 className="font-bold">Components</h3>
          <div className="mt-4 space-y-3">
            {config.availableComponents.map((type) => (
              <button
                key={type}
                type="button"
                draggable
                onDragStart={(event) => event.dataTransfer.setData("component/type", type)}
                onClick={() => addComponent(type)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-3 text-left text-sm hover:border-cyan-400"
              >
                {componentLibrary[type].label}
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-xl bg-slate-950 p-3 text-xs leading-5 text-slate-300">
            Drag components into the canvas, then press one pin and release on another pin to create a wire.
          </div>
        </aside>

        <main
          ref={canvasRef}
          onDrop={onDrop}
          onDragOver={(event) => event.preventDefault()}
          onPointerMove={moveComponent}
          onPointerUp={stopMove}
          className="relative min-h-[560px] overflow-hidden rounded-2xl border border-slate-700 bg-slate-950"
        >
          <svg className="pointer-events-none absolute inset-0 h-full w-full">
            {state.connections.map((connection) => {
              const fromComponent = state.components.find((item) => item.id === connection.from.componentId);
              const toComponent = state.components.find((item) => item.id === connection.to.componentId);
              if (!fromComponent || !toComponent) return null;
              const from = getPinPosition(fromComponent, connection.from.pin);
              const to = getPinPosition(toComponent, connection.to.pin);
              return (
                <line
                  key={connection.id}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke="#22d3ee"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {state.components.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-center text-slate-500">
              Drop or click components to start building the circuit.
            </div>
          ) : null}

          {state.components.map((component) => {
            const metadata = componentLibrary[component.type];
            const [width, height] = componentSize[component.type] || [140, 90];
            return (
              <div
                key={component.id}
                onPointerDown={(event) => startMove(event, component.id)}
                className={`absolute select-none rounded-xl border border-white/10 ${metadata.color} p-3 text-white shadow-xl`}
                style={{ left: component.x, top: component.y, width, height }}
              >
                <p className="text-sm font-bold">{metadata.label}</p>
                <div className="mt-2 text-xs text-white/75">{component.id.split("-").slice(-1)}</div>
                {metadata.pins.map((pin) => {
                  const position = pinOffsets[component.type]?.[pin] || [20, 20];
                  const endpoint = { componentId: component.id, pin };
                  const selected = selectedPin && sameEndpoint(selectedPin, endpoint);
                  return (
                    <button
                      key={pin}
                      type="button"
                      data-pin="true"
                      onPointerDown={(event) => {
                        event.stopPropagation();
                        createConnection(endpoint);
                      }}
                      className={`absolute flex h-5 w-5 items-center justify-center rounded-full border text-[8px] ${
                        selected ? "border-yellow-200 bg-yellow-300 text-slate-950" : "border-white bg-slate-950 text-white"
                      }`}
                      style={{ left: position[0] - 10, top: position[1] - 10 }}
                      title={`${metadata.label} ${pin}`}
                    >
                      {pin.replace("CATHODE", "C").replace("ANODE", "A")}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </main>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Code</h3>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  status === "RUNNING"
                    ? "bg-emerald-500 text-slate-950"
                    : status === "PAUSED"
                      ? "bg-amber-400 text-slate-950"
                      : "bg-slate-700 text-slate-200"
                }`}
              >
                {status}
              </span>
            </div>
            <textarea
              value={state.code}
              onChange={(event) => setState((current) => ({ ...current, code: event.target.value }))}
              spellCheck="false"
              className="mt-4 h-64 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-sm text-slate-100 outline-none focus:border-cyan-400"
            />
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={runSimulation} className="rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-slate-950">
                Run
              </button>
              <button type="button" onClick={state.paused ? resumeSimulation : pauseSimulation} disabled={!state.running} className="rounded-xl bg-amber-400 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50">
                {state.paused ? "Resume" : "Pause"}
              </button>
              <button type="button" onClick={stopSimulation} className="rounded-xl border border-slate-600 px-4 py-2 font-semibold">
                Stop
              </button>
              <button type="button" onClick={resetSimulation} className="rounded-xl border border-slate-600 px-4 py-2 font-semibold">
                Reset
              </button>
            </div>
          </section>

          <SensorDashboard config={config} state={state} />

          <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
            <h3 className="font-bold">Ask AURA X</h3>
            <textarea
              value={aiQuestion}
              onChange={(event) => setAiQuestion(event.target.value)}
              className="mt-3 h-20 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm outline-none focus:border-cyan-400"
            />
            <button type="button" onClick={askAuraX} className="mt-3 rounded-xl bg-violet-600 px-4 py-2 font-semibold hover:bg-violet-500">
              Ask AURA X
            </button>
            {aiAnswer ? <p className="mt-3 rounded-xl bg-slate-950 p-3 text-sm leading-6 text-slate-300">{aiAnswer}</p> : null}
          </section>
        </aside>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
          <h3 className="font-bold">Validation</h3>
          <div className="mt-3 space-y-2">
            {state.errors.length ? (
              state.errors.map((error) => (
                <p key={error} className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-200">
                  ERROR: {error}
                </p>
              ))
            ) : (
              <p className="rounded-lg bg-slate-950 px-3 py-2 text-sm text-slate-300">
                Run validation to check components, wiring, and code.
              </p>
            )}
            {state.practicalComplete ? (
              <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-200">
                Experiment Practical: COMPLETED
              </p>
            ) : null}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">Simulation Console</h3>
            <span className="text-xs text-slate-400">{state.connections.length} wires</span>
          </div>
          <div className="mt-3 max-h-60 space-y-2 overflow-auto">
            {state.console.map((entry) => (
              <p key={entry.id} className="rounded-lg bg-slate-950 px-3 py-2 font-mono text-xs text-slate-300">
                [{entry.time}] {entry.message}
              </p>
            ))}
          </div>
        </section>
      </div>

      {state.connections.length ? (
        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
          <h3 className="font-bold">Wires</h3>
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {state.connections.map((connection) => (
              <button
                key={connection.id}
                type="button"
                onClick={() => deleteWire(connection.id)}
                className="rounded-lg border border-slate-700 px-3 py-2 text-left text-sm text-slate-300 hover:border-red-400"
              >
                {pinKey(connection.from)} {"->"} {pinKey(connection.to)} Delete
              </button>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
