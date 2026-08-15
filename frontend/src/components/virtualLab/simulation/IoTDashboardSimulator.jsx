import { useEffect, useState } from "react";

function metricPercent(value, max) {
  return Math.max(5, Math.min(100, Math.round((value / max) * 100)));
}

export default function IoTDashboardSimulator({ experiment }) {
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0);
  const temperature = Number((29.8 + Math.sin(tick / 2) * 3).toFixed(1));
  const humidity = Math.round(63 + Math.cos(tick / 3) * 8);
  const light = Math.round(74 + Math.sin(tick / 4) * 18);
  const motion = tick % 5 === 0;

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => setTick((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const metrics = [
    { label: "Temperature", value: `${temperature} C`, percent: metricPercent(temperature, 45) },
    { label: "Humidity", value: `${humidity}%`, percent: humidity },
    { label: "Light", value: `${light}%`, percent: light },
    { label: "Motion", value: motion ? "DETECTED" : "CLEAR", percent: motion ? 100 : 15 },
  ];

  return (
    <div className="space-y-5">
      <header className="border-b border-slate-700 pb-5">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
          Live IoT Monitoring Simulator
        </p>
        <h2 className="mt-2 text-3xl font-bold">{experiment.title}</h2>
        <p className="mt-2 text-slate-300">
          Browser simulation with deterministic sensor values, status cards, charts, and event logs.
        </p>
      </header>
      <div className="flex gap-3">
        <button type="button" onClick={() => setRunning(true)} className="rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950">
          Start
        </button>
        <button type="button" onClick={() => setRunning(false)} className="rounded-xl bg-amber-400 px-5 py-3 font-semibold text-slate-950">
          Pause
        </button>
        <button type="button" onClick={() => { setRunning(false); setTick(0); }} className="rounded-xl border border-slate-600 px-5 py-3 font-semibold">
          Reset
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <section key={metric.label} className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">{metric.label}</p>
            <p className="mt-2 text-3xl font-bold text-white">{metric.value}</p>
            <div className="mt-4 h-3 rounded-full bg-slate-800">
              <div className="h-3 rounded-full bg-cyan-400" style={{ width: `${metric.percent}%` }} />
            </div>
          </section>
        ))}
      </div>
      <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
        <h3 className="font-bold">Event Log</h3>
        <div className="mt-4 space-y-2 font-mono text-xs text-slate-300">
          <p>[tick {tick}] Device status: {running ? "ONLINE" : "PAUSED"}</p>
          <p>[tick {tick}] Temperature: {temperature} C, Humidity: {humidity}%</p>
          <p>[tick {tick}] Motion: {motion ? "DETECTED" : "CLEAR"}, Light: {light}%</p>
        </div>
      </section>
    </div>
  );
}
