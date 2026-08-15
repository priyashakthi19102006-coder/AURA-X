export default function VideoProgress({
  watchedPercentage,
  completed,
  onMarkComplete,
}) {
  return (
    <section className="rounded-2xl bg-slate-700/70 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-semibold text-white">Learning Progress</h3>
          <p className="mt-1 text-sm text-slate-300">
            {completed ? "Video completed" : `${watchedPercentage}% watched`}
          </p>
        </div>

        <button
          type="button"
          onClick={onMarkComplete}
          disabled={completed}
          className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {completed ? "Completed" : "Mark Complete"}
        </button>
      </div>

      <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-900">
        <div
          className="h-full rounded-full bg-emerald-400 transition-all duration-500"
          style={{ width: `${watchedPercentage}%` }}
        />
      </div>
    </section>
  );
}
