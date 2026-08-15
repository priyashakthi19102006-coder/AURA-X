import { useState } from "react";
import { useParams } from "react-router-dom";
import WorkspaceTabs from "../../components/virtualLab/WorkspaceTabs";
import TheoryPanel from "../../components/virtualLab/workspace/TheoryPanel";
import VideoPanel from "../../components/virtualLab/workspace/VideoPanel";
import SimulationPanel from "../../components/virtualLab/workspace/SimulationPanel";
import DiagramViewer from "../../components/virtualLab/wiring/DiagramViewer";
import QuizPanel from "../../components/virtualLab/workspace/QuizPanel";
import AIAssistantPanel from "../../components/virtualLab/workspace/AIAssistantPanel";
import VivaPanel from "../../components/virtualLab/workspace/VivaPanel";
import FinalTestPanel from "../../components/virtualLab/workspace/FinalTestPanel";
import ReportPanel from "../../components/virtualLab/workspace/ReportPanel";
import CertificatePanel from "../../components/virtualLab/workspace/CertificatePanel";
import { loadExperiment } from "../../utils/experimentLoader";

export default function ExperimentWorkspace() {
  const [activeTab, setActiveTab] = useState("theory");
  const [assessmentMode, setAssessmentMode] = useState(false);
  const { department, experimentId } = useParams();
  const experiment = loadExperiment(department, experimentId);
  const experimentTitle = experiment?.title || "Experiment";
  const departmentTitle = experiment?.departmentTitle || department;

  return (
    <div className="min-h-screen bg-slate-950 text-white aura-surface-grid">
      <div className={assessmentMode ? "mx-auto max-w-[1600px] p-4" : "mx-auto max-w-7xl p-8"}>
        {!assessmentMode ? (
          <>
            <div className="aura-page rounded-3xl border border-white/10 bg-slate-900/75 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-300">
                AURA X Experiment Workspace
              </p>
              <h1 className="mt-3 text-4xl font-black md:text-5xl">{experimentTitle}</h1>
              <p className="mt-3 text-gray-400">Department: {departmentTitle}</p>
            </div>

            <WorkspaceTabs activeTab={activeTab} setActiveTab={setActiveTab} />
          </>
        ) : (
          <header className="mb-4 flex items-center justify-between rounded-xl border border-white/10 bg-slate-950 px-5 py-3">
            <p className="font-semibold">AURA X DBMS Final Test</p>
            <p className="text-sm text-slate-400">Assessment mode active</p>
          </header>
        )}

        <div className={assessmentMode ? "min-h-[500px] bg-slate-800 p-4" : "mt-8 min-h-[500px] rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/30 md:p-10"}>
          {activeTab === "theory" && <TheoryPanel experiment={experiment} />}
          {activeTab === "video" && <VideoPanel experiment={experiment} />}
          {activeTab === "simulation" && (
            <SimulationPanel
              experiment={experiment}
              onWatchVideo={() => setActiveTab("video")}
            />
          )}
          {activeTab === "wiring" && <DiagramViewer experiment={experiment} />}
          {activeTab === "quiz" && <QuizPanel experiment={experiment} />}
          {activeTab === "assistant" && <AIAssistantPanel experiment={experiment} />}
          {activeTab === "viva" && (
            <VivaPanel
              key={experiment?.id || "viva-panel"}
              experiment={experiment}
            />
          )}
          {activeTab === "final-test" && (
            <FinalTestPanel
              experiment={experiment}
              onAssessmentModeChange={setAssessmentMode}
            />
          )}
          {activeTab === "report" && <ReportPanel experiment={experiment} />}
          {activeTab === "certificate" && <CertificatePanel experiment={experiment} />}
        </div>
      </div>
    </div>
  );
}
