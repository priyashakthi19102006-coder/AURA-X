export default function SimulationControls({
  status,
  canStart,
  canPause,
  canAdvance,
  onStart,
  onPause,
  onReset,
  onNextStep,
}) {
  const buttonBase =
    "rounded-xl px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-45";

  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-xl font-bold text-white">Control Panel</h3>
          <p className="text-sm text-slate-400">State: {status}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={onStart}
          disabled={!canStart}
          className={`${buttonBase} bg-cyan-400 text-slate-950 hover:bg-cyan-300`}
        >
          Start
        </button>

        <button
          type="button"
          onClick={onPause}
          disabled={!canPause}
          className={`${buttonBase} bg-amber-400 text-slate-950 hover:bg-amber-300`}
        >
          Pause
        </button>

        <button
          type="button"
          onClick={onReset}
          className={`${buttonBase} border border-slate-600 text-slate-100 hover:border-slate-400 hover:bg-slate-800`}
        >
          Reset
        </button>

        <button
          type="button"
          onClick={onNextStep}
          disabled={!canAdvance}
          className={`${buttonBase} bg-emerald-500 text-slate-950 hover:bg-emerald-400`}
        >
          Next Step
        </button>
      </div>
    </section>
  );
}
