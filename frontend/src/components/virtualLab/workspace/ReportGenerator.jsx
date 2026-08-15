export default function ReportGenerator({
  report,
  onFieldChange,
  onGenerate,
  onSaveHistory,
  onExportPdf,
}) {
  return (
    <section className="rounded-2xl bg-slate-700/70 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h3 className="text-2xl font-bold text-white">Report Generator</h3>
          <p className="mt-1 text-sm text-slate-300">
            Complete the observation, result, and conclusion before exporting.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onGenerate}
            className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            Generate Report
          </button>
          <button
            type="button"
            onClick={onSaveHistory}
            className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            Save History
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Export PDF
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold text-slate-200">
            Student Observation
          </span>
          <textarea
            value={report.observation}
            onChange={(event) => onFieldChange("observation", event.target.value)}
            rows={6}
            className="mt-2 w-full rounded-2xl border border-slate-600 bg-slate-900 p-4 text-slate-100 outline-none transition focus:border-cyan-400"
            placeholder="Record readings, behavior, screenshots, or practical observations."
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-slate-200">Result</span>
          <textarea
            value={report.result}
            onChange={(event) => onFieldChange("result", event.target.value)}
            rows={6}
            className="mt-2 w-full rounded-2xl border border-slate-600 bg-slate-900 p-4 text-slate-100 outline-none transition focus:border-cyan-400"
            placeholder="Summarize whether the expected output was achieved."
          />
        </label>

        <label className="block lg:col-span-2">
          <span className="text-sm font-semibold text-slate-200">
            Conclusion
          </span>
          <textarea
            value={report.conclusion}
            onChange={(event) => onFieldChange("conclusion", event.target.value)}
            rows={5}
            className="mt-2 w-full rounded-2xl border border-slate-600 bg-slate-900 p-4 text-slate-100 outline-none transition focus:border-cyan-400"
            placeholder="Write the learning outcome and final conclusion."
          />
        </label>
      </div>
    </section>
  );
}
