import { useMemo, useState } from "react";
import DiagramModal from "./DiagramModal";
import DiagramToolbar from "./DiagramToolbar";

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

function normalizeDiagrams(experiment) {
  const diagrams = Array.isArray(experiment?.wiringDiagrams)
    ? experiment.wiringDiagrams
    : [];

  if (diagrams.length > 0) {
    return diagrams.filter((diagram) => diagram?.src);
  }

  return experiment?.wiringDiagram?.src ? [experiment.wiringDiagram] : [];
}

function buildDownloadName(experimentTitle, diagramTitle) {
  return `${[experimentTitle, diagramTitle || "wiring-diagram"]
    .filter(Boolean)
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}.svg`;
}

export default function DiagramViewer({ experiment }) {
  const diagrams = useMemo(() => normalizeDiagrams(experiment), [experiment]);
  const [activeDiagramIndex, setActiveDiagramIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const activeDiagram = diagrams[activeDiagramIndex] || diagrams[0];
  const experimentTitle = experiment?.title || "Virtual Lab Experiment";
  const downloadName = buildDownloadName(experimentTitle, activeDiagram?.title);

  function selectDiagram(index) {
    setActiveDiagramIndex(index);
    setZoom(1);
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

  if (!activeDiagram) {
    return (
      <div className="rounded-3xl bg-slate-800 p-8">
        <h2 className="text-3xl font-bold">Wiring Diagram</h2>
        <div className="mt-8 flex min-h-[360px] items-center justify-center rounded-2xl border border-dashed border-slate-600 bg-slate-900/60">
          <p className="text-xl font-semibold text-slate-300">
            Diagram Coming Soon
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-700 pb-6">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
          Wiring Diagram
        </p>
        <h2 className="mt-3 text-3xl font-bold">{experimentTitle}</h2>
        <p className="mt-2 text-slate-300">
          {activeDiagram.caption || "Inspect the experiment wiring before running the simulation."}
        </p>
      </header>

      <DiagramToolbar
        diagrams={diagrams}
        activeDiagramIndex={activeDiagramIndex}
        zoom={zoom}
        onSelectDiagram={selectDiagram}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onResetZoom={resetZoom}
        onFullscreen={() => setFullscreenOpen(true)}
        downloadName={downloadName}
      />

      <section className="overflow-auto rounded-2xl border border-slate-700 bg-slate-900/70 p-6">
        <div className="min-h-[420px] rounded-xl bg-slate-950 p-4">
          <img
            src={activeDiagram.src}
            alt={activeDiagram.alt || `${experimentTitle} wiring diagram`}
            className="mx-auto h-auto max-w-full origin-top transition-transform duration-200"
            style={{ transform: `scale(${zoom})` }}
          />
        </div>
      </section>

      <DiagramModal
        open={fullscreenOpen}
        diagram={activeDiagram}
        diagrams={diagrams}
        activeDiagramIndex={activeDiagramIndex}
        zoom={zoom}
        experimentTitle={experimentTitle}
        downloadName={downloadName}
        onClose={() => setFullscreenOpen(false)}
        onSelectDiagram={selectDiagram}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onResetZoom={resetZoom}
      />
    </div>
  );
}
