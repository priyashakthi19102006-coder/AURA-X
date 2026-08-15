import { useMemo, useState } from "react";

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

function buildDownloadName(experimentTitle) {
  return `${(experimentTitle || "wiring-diagram")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}-wiring-diagram.svg`;
}

export default function WiringDiagramModal({
  open,
  onClose,
  diagram,
  experimentTitle,
}) {
  const [zoom, setZoom] = useState(1);

  const downloadName = useMemo(
    () => buildDownloadName(experimentTitle),
    [experimentTitle]
  );

  if (!open) {
    return null;
  }

  function zoomIn() {
    setZoom((currentZoom) => Math.min(currentZoom + ZOOM_STEP, MAX_ZOOM));
  }

  function zoomOut() {
    setZoom((currentZoom) => Math.max(currentZoom - ZOOM_STEP, MIN_ZOOM));
  }

  function resetZoom() {
    setZoom(1);
  }

  function handleClose() {
    resetZoom();
    onClose?.();
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95">
      <div className="flex h-full w-full flex-col">
        <div className="flex flex-col gap-4 border-b border-slate-700 bg-slate-900 px-6 py-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">
              Wiring Diagram
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white">
              {diagram?.title || `${experimentTitle} Wiring Diagram`}
            </h2>
            <p className="mt-2 text-slate-300">
              {diagram?.caption ||
                "Inspect the experiment wiring in full-screen mode before starting the practical workflow."}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={zoomOut}
              disabled={!diagram?.src}
              className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Zoom Out
            </button>
            <button
              onClick={resetZoom}
              disabled={!diagram?.src}
              className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Reset
            </button>
            <button
              onClick={zoomIn}
              disabled={!diagram?.src}
              className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Zoom In
            </button>
            {diagram?.src ? (
              <a
                href={diagram.src}
                download={downloadName}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Download Image
              </a>
            ) : null}
            <button
              onClick={handleClose}
              className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400"
            >
              Close
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden bg-slate-950 px-4 py-5">
          {diagram?.src ? (
            <div className="flex h-full flex-col">
              <div className="flex-1 overflow-auto rounded-2xl border border-slate-800 bg-slate-950 p-4">
                <img
                  src={diagram.src}
                  alt={diagram.alt || `${experimentTitle} wiring diagram`}
                  className="mx-auto h-auto max-w-full origin-top transition-transform duration-200"
                  style={{ transform: `scale(${zoom})` }}
                />
              </div>

              <div className="mt-4 flex items-center justify-between text-sm text-slate-400">
                <span>Responsive viewer with scroll to inspect details</span>
                <span>{Math.round(zoom * 100)}% zoom</span>
              </div>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center">
              <div className="w-full max-w-2xl rounded-3xl border border-dashed border-slate-700 bg-slate-900/70 p-10 text-center">
                <h3 className="text-2xl font-bold text-white">
                  Wiring Diagram Unavailable
                </h3>
                <p className="mt-3 text-slate-300">
                  This experiment does not have a wiring diagram in its data yet.
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  Add a `wiringDiagram` object to the experiment record to show it here.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
