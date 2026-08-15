import LearningDashboard from "../components/learning/LearningDashboard";
import CodingPlayground from "../components/learning/CodingPlayground";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

function LearningHub() {
  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <Topbar />
        <main className="aura-page aura-surface-grid p-5 pt-8 md:p-10">
          <div className="space-y-8">
            <LearningDashboard />
            <CodingPlayground />
          </div>
        </main>
      </div>
    </div>
  );
}

export default LearningHub;
