import DiagramToolbar from "./DiagramToolbar";

export default function DiagramModal({
  open,
  diagram,
  diagrams,
  activeDiagramIndex,
  zoom,
  experimentTitle,
  downloadName,
  onClose,
  onSelectDiagram,
  onZoomIn,
  onZoomOut,
  onResetZoom,
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95">
      <div className="flex h-full w-full flex-col">
        <div className="border-b border-slate-700 bg-slate-900 px-6 py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">
                Wiring Diagram
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white">
                {diagram?.title || `${experimentTitle} Wiring Diagram`}
              </h2>
              <p className="mt-2 text-slate-300">
                {diagram?.caption || "Inspect the wiring diagram in fullscreen mode."}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400"
            >
              Close
            </button>
          </div>

          <div className="mt-5">
            <DiagramToolbar
              diagrams={diagrams}
              activeDiagramIndex={activeDiagramIndex}
              zoom={zoom}
              onSelectDiagram={onSelectDiagram}
              onZoomIn={onZoomIn}
              onZoomOut={onZoomOut}
              onResetZoom={onResetZoom}
              downloadName={downloadName}
              showFullscreen={false}
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-slate-950 p-5">
          <img
            src={diagram.src}
            alt={diagram.alt || `${experimentTitle} wiring diagram`}
            className="mx-auto h-auto max-w-full origin-top transition-transform duration-200"
            style={{ transform: `scale(${zoom})` }}
          />
        </div>
      </div>
    </div>
  );
}
