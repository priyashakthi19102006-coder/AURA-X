export default function SimulationCanvas({
  experimentTitle,
  steps,
  currentStep,
  completedSteps,
  status,
  progress,
}) {
  const hasSteps = steps.length > 0;

  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-950/50 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">
            Simulation Canvas
          </p>
          <h3 className="mt-2 text-2xl font-bold text-white">
            {experimentTitle}
          </h3>
        </div>

        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-100">
          {status}
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between text-sm text-slate-300">
          <span>Progress</span>
          <span>{progress}%</span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-8 min-h-[280px] rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        {hasSteps ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {steps.map((step, index) => {
              const isCompleted = completedSteps.includes(index);
              const isCurrent = currentStep === index;

              return (
                <article
                  key={step.id}
                  className={`rounded-xl border p-4 transition ${
                    isCompleted
                      ? "border-emerald-500/50 bg-emerald-500/10"
                      : isCurrent
                        ? "border-cyan-400/70 bg-cyan-500/10"
                        : "border-slate-700 bg-slate-800/70"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        isCompleted
                          ? "bg-emerald-400 text-slate-950"
                          : isCurrent
                            ? "bg-cyan-300 text-slate-950"
                            : "bg-slate-700 text-slate-300"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-white">{step.title}</p>
                      <p className="mt-2 text-sm leading-6 text-slate-300">
                        {step.instruction}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="flex h-full min-h-[220px] items-center justify-center rounded-xl border border-dashed border-slate-700 text-center">
            <p className="max-w-md text-slate-300">
              Procedure steps are not available for this experiment yet.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
