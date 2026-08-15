import { useMemo, useState } from "react";
import SimulationCanvas from "../simulation/SimulationCanvas";
import SimulationControls from "../simulation/SimulationControls";
import SimulationLog from "../simulation/SimulationLog";
import SimulationStatus from "../simulation/SimulationStatus";
import SimulationTypeResolver from "../simulation/SimulationTypeResolver";

function buildProcedureSteps(experiment) {
  const procedure = Array.isArray(experiment?.procedure)
    ? experiment.procedure
    : [];

  return procedure.map((instruction, index) => ({
    id: `${experiment?.id || "experiment"}-step-${index + 1}`,
    number: index + 1,
    title: `Step ${index + 1}`,
    instruction,
  }));
}

function createLogEntry(title, message) {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    message,
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

export default function SimulationPanel({ experiment }) {
  const steps = useMemo(() => buildProcedureSteps(experiment), [experiment]);
  const experimentId = experiment?.id || "missing-experiment";
  const [simulationState, setSimulationState] = useState({
    experimentId,
    status: "Ready",
    currentStepIndex: 0,
    completedSteps: [],
    logEntries: [],
  });
  const activeState =
    simulationState.experimentId === experimentId
      ? simulationState
      : {
          experimentId,
          status: "Ready",
          currentStepIndex: 0,
          completedSteps: [],
          logEntries: [],
        };
  const { status, currentStepIndex, completedSteps, logEntries } = activeState;

  const totalSteps = steps.length;
  const completedCount = completedSteps.length;
  const isComplete = totalSteps > 0 && completedCount === totalSteps;
  const progress =
    totalSteps === 0 ? 0 : Math.round((completedCount / totalSteps) * 100);
  const currentStep =
    currentStepIndex < totalSteps ? steps[currentStepIndex] : null;
  const expectedOutput =
    experiment?.expectedOutput ||
    "Complete the procedure steps to observe the expected result.";

  function startSimulation() {
    if (totalSteps === 0) {
      setSimulationState((state) => ({
        experimentId,
        status: "Unavailable",
        currentStepIndex,
        completedSteps,
        logEntries: [
          createLogEntry(
            "Procedure Missing",
            "This experiment does not include procedure steps for simulation."
          ),
          ...(state.experimentId === experimentId ? state.logEntries : []),
        ],
      }));
      return;
    }

    setSimulationState((state) => ({
      experimentId,
      status: "Running",
      currentStepIndex,
      completedSteps,
      logEntries: [
        createLogEntry(
          "Simulation Started",
          `Workspace started with ${totalSteps} procedure steps.`
        ),
        ...(state.experimentId === experimentId ? state.logEntries : []),
      ],
    }));
  }

  function pauseSimulation() {
    setSimulationState((state) => ({
      experimentId,
      status: "Paused",
      currentStepIndex,
      completedSteps,
      logEntries: [
        createLogEntry(
          "Simulation Paused",
          "The current procedure step has been paused."
        ),
        ...(state.experimentId === experimentId ? state.logEntries : []),
      ],
    }));
  }

  function resetSimulation() {
    setSimulationState({
      experimentId,
      status: "Ready",
      currentStepIndex: 0,
      completedSteps: [],
      logEntries: [
        createLogEntry(
          "Simulation Reset",
          "Workspace returned to the first procedure step."
        ),
      ],
    });
  }

  function moveToNextStep() {
    if (!currentStep || status !== "Running") {
      return;
    }

    const nextCompletedSteps = completedSteps.includes(currentStepIndex)
      ? completedSteps
      : [...completedSteps, currentStepIndex];
    const nextStepIndex = currentStepIndex + 1;

    if (nextStepIndex >= totalSteps) {
      setSimulationState((state) => ({
        experimentId,
        status: "Completed",
        currentStepIndex: totalSteps,
        completedSteps: nextCompletedSteps,
        logEntries: [
          createLogEntry(
            "Simulation Completed",
            `Expected output reached: ${expectedOutput}`
          ),
          ...(state.experimentId === experimentId ? state.logEntries : []),
        ],
      }));
      return;
    }

    setSimulationState((state) => ({
      experimentId,
      status,
      currentStepIndex: nextStepIndex,
      completedSteps: nextCompletedSteps,
      logEntries: [
        createLogEntry(
          `${currentStep.title} Completed`,
          `Next step ready: ${steps[nextStepIndex].instruction}`
        ),
        ...(state.experimentId === experimentId ? state.logEntries : []),
      ],
    }));
  }

  if (!experiment) {
    return (
      <div className="rounded-2xl border border-slate-700 bg-slate-900/70 p-8">
        <h2 className="text-3xl font-bold text-white">Simulation Workspace</h2>
        <p className="mt-4 text-slate-300">
          This experiment could not be loaded, so the simulation workspace is
          unavailable.
        </p>
      </div>
    );
  }

  if (experiment.simulationType) {
    return <SimulationTypeResolver experiment={experiment} />;
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-700 pb-6">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
          Professional Simulation Workspace
        </p>
        <h2 className="mt-3 text-3xl font-bold text-white">
          {experiment.title}
        </h2>
        <p className="mt-2 max-w-3xl text-slate-300">
          Follow the experiment procedure step by step and validate the result
          against the expected output.
        </p>
      </header>

      <SimulationCanvas
        experimentTitle={experiment.title}
        steps={steps}
        currentStep={currentStepIndex}
        completedSteps={completedSteps}
        status={status}
        progress={progress}
      />

      <SimulationControls
        status={status}
        canStart={totalSteps > 0 && status !== "Running" && !isComplete}
        canPause={status === "Running"}
        canAdvance={status === "Running" && Boolean(currentStep)}
        onStart={startSimulation}
        onPause={pauseSimulation}
        onReset={resetSimulation}
        onNextStep={moveToNextStep}
      />

      <SimulationStatus
        currentStep={currentStep}
        totalSteps={totalSteps}
        completedCount={completedCount}
        expectedOutput={expectedOutput}
      />

      <SimulationLog entries={logEntries} />
    </div>
  );
}
