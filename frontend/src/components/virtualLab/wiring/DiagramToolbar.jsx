export default function DiagramToolbar({
  diagrams,
  activeDiagramIndex,
  zoom,
  onSelectDiagram,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onFullscreen,
  downloadName,
  showFullscreen = true,
}) {
  const activeDiagram = diagrams[activeDiagramIndex];
  const hasDiagram = Boolean(activeDiagram?.src);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-700 bg-slate-900/70 p-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="text-sm font-semibold text-slate-300" htmlFor="diagram-select">
          Diagram
        </label>
        <select
          id="diagram-select"
          value={activeDiagramIndex}
          onChange={(event) => onSelectDiagram(Number(event.target.value))}
          disabled={!hasDiagram}
          className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {diagrams.map((diagram, index) => (
            <option key={`${diagram.title}-${index}`} value={index}>
              {diagram.title || `Diagram ${index + 1}`}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onZoomOut}
          disabled={!hasDiagram}
          className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Zoom Out
        </button>

        <button
          type="button"
          onClick={onResetZoom}
          disabled={!hasDiagram}
          className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {Math.round(zoom * 100)}%
        </button>

        <button
          type="button"
          onClick={onZoomIn}
          disabled={!hasDiagram}
          className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Zoom In
        </button>

        {showFullscreen ? (
          <button
            type="button"
            onClick={onFullscreen}
            disabled={!hasDiagram}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Fullscreen
          </button>
        ) : null}

        {hasDiagram ? (
          <a
            href={activeDiagram.src}
            download={downloadName}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            Download Image
          </a>
        ) : null}
      </div>
    </div>
  );
}
