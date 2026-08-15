import LiveCircuitWorkspace from "./LiveCircuitWorkspace";
import SQLLab from "./SQLLab";
import IoTDashboardSimulator from "./IoTDashboardSimulator";

function AdapterPending({ experiment }) {
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900/70 p-8">
      <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
        {experiment.simulationType} adapter
      </p>
      <h2 className="mt-3 text-3xl font-bold">{experiment.title}</h2>
      <p className="mt-4 text-slate-300">
        This experiment is registered for a dedicated practical engine. Add or connect the
        {` ${experiment.simulationType} `} simulator module in the registry to make it live.
      </p>
    </div>
  );
}

export default function SimulationTypeResolver({ experiment }) {
  if (
    !experiment?.simulationType ||
    experiment?.simulationConfig?.status === "coming-soon" ||
    experiment?.simulationConfig?.status === "adapter-pending"
  ) {
    return <AdapterPending experiment={{ ...experiment, simulationType: "generic" }} />;
  }

  if (experiment.simulationType === "circuit" || experiment.simulationType === "arduino") {
    return <LiveCircuitWorkspace experiment={experiment} config={experiment.simulationConfig} />;
  }

  if (experiment.simulationType === "sql") {
    return <SQLLab experiment={experiment} />;
  }

  if (experiment.simulationType === "iot") {
    return <IoTDashboardSimulator experiment={experiment} />;
  }

  return <AdapterPending experiment={experiment} />;
}
