import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1">

        {/* Topbar */}
        <Topbar />

        {/* Dashboard Content */}
        <div className="p-10 space-y-10">

          <h1 className="text-5xl font-bold">
            Welcome to AURA X 👋
          </h1>

          <p className="text-slate-400 mt-3">
            Your Personal AI Operating System
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">

            <div
              onClick={() => navigate("/chat")}
              className="bg-slate-900 rounded-2xl p-6 hover:-translate-y-2 hover:shadow-2xl hover:shadow-violet-500/20 transition-all duration-300 cursor-pointer"
            >
              <h2 className="text-2xl font-bold">🤖 AI Assistant</h2>
              <p className="text-slate-400 mt-3">
                Chat with your personal AI.
              </p>
            </div>

            <div
              onClick={() => navigate("/resume")}
              className="bg-slate-900 rounded-2xl p-6 hover:-translate-y-2 hover:shadow-2xl hover:shadow-violet-500/20 transition-all duration-300 cursor-pointer"
            >

              <h2 className="text-2xl font-bold">
                📄 Resume Builder
              </h2>

              <p className="text-slate-400 mt-3">
                Build an ATS-friendly resume.
              </p>

            </div>

            <div className="bg-slate-900 rounded-2xl p-6 hover:-translate-y-2 hover:shadow-2xl hover:shadow-violet-500/20 transition-all duration-300">
              <h2 className="text-2xl font-bold">🎤 Mock Interview</h2>
              <p className="text-slate-400 mt-3">
                Practice AI interviews.
              </p>
            </div>

            <div className="bg-slate-900 rounded-2xl p-6 hover:-translate-y-2 hover:shadow-2xl hover:shadow-violet-500/20 transition-all duration-300">
              <h2 className="text-2xl font-bold">📚 Learning Hub</h2>
              <p className="text-slate-400 mt-3">
                Learn with AI.
              </p>
            </div>

            <div className="bg-slate-900 rounded-2xl p-6 hover:-translate-y-2 hover:shadow-2xl hover:shadow-violet-500/20 transition-all duration-300">
              <h2 className="text-2xl font-bold">❤️ Health Hub</h2>
              <p className="text-slate-400 mt-3">
                Track your health and wellness.
              </p>
            </div>

            <div className="bg-slate-900 rounded-2xl p-6 hover:-translate-y-2 hover:shadow-2xl hover:shadow-violet-500/20 transition-all duration-300">
              <h2 className="text-2xl font-bold">🎨 Creator Studio</h2>
              <p className="text-slate-400 mt-3">
                Create content using AI.
              </p>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;