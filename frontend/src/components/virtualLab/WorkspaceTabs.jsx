const tabs = [
  { id: "theory", label: "Theory" },
  { id: "video", label: "Video" },
  { id: "simulation", label: "Simulation" },
  { id: "wiring", label: "Wiring Diagram" },
  { id: "quiz", label: "Quiz" },
  { id: "assistant", label: "AI Assistant" },
  { id: "viva", label: "AI Viva" },
  { id: "final-test", label: "Final Test" },
  { id: "report", label: "Report" },
  { id: "certificate", label: "Certificate" },
];

export default function WorkspaceTabs({ activeTab, setActiveTab }) {
  return (
    <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5 xl:grid-cols-10" role="tablist" aria-label="Experiment workspace tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`min-h-12 rounded-xl border p-3 text-sm font-semibold transition-all duration-300 active:scale-[0.98] ${
            activeTab === tab.id
              ? "border-cyan-300/40 bg-gradient-to-r from-blue-600 to-cyan-500/80 text-white shadow-lg shadow-cyan-950/30"
              : "border-white/10 bg-slate-800/80 text-gray-300 hover:-translate-y-0.5 hover:bg-slate-700"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
