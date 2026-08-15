export default function SimulationStatus({
  currentStep,
  totalSteps,
  completedCount,
  expectedOutput,
}) {
  const stepLabel = currentStep
    ? `Step ${currentStep.number} of ${totalSteps}`
    : totalSteps > 0
      ? "All steps completed"
      : "No procedure available";

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">
              Current Step
            </p>
            <h3 className="mt-2 text-xl font-bold text-white">{stepLabel}</h3>
          </div>
          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-300">
            {completedCount}/{totalSteps}
          </span>
        </div>

        <p className="mt-5 leading-7 text-slate-200">
          {currentStep?.instruction ||
            "The simulation workflow has reached the expected output stage."}
        </p>
      </section>

      <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6">
        <p className="text-sm uppercase tracking-[0.25em] text-emerald-300">
          Expected Output
        </p>
        <p className="mt-5 leading-7 text-slate-200">{expectedOutput}</p>
      </section>
    </div>
  );
}
