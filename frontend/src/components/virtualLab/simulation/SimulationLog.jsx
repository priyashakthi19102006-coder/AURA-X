export default function SimulationLog({ entries }) {
  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6">
      <h3 className="text-xl font-bold text-white">Simulation Log</h3>

      <div className="mt-5 max-h-72 space-y-3 overflow-y-auto pr-2">
        {entries.length > 0 ? (
          entries.map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-slate-100">
                  {entry.title}
                </p>
                <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
                  {entry.time}
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                {entry.message}
              </p>
            </div>
          ))
        ) : (
          <p className="rounded-xl border border-dashed border-slate-700 px-4 py-6 text-center text-slate-400">
            Simulation events will appear here after the workspace starts.
          </p>
        )}
      </div>
    </section>
  );
}
