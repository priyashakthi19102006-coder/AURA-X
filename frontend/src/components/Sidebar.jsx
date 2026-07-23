import { Link } from "react-router-dom";

function Sidebar() {
  return (
    <div className="w-64 min-h-screen bg-slate-900 border-r border-slate-800 p-6 flex flex-col">

      <h1 className="text-3xl font-bold text-violet-500 mb-10">
        AURA X
      </h1>

      <nav className="space-y-4">

        <Link
          to="/dashboard"
          className="block p-3 rounded-xl bg-violet-600 text-white font-semibold"
        >
          🏠 Dashboard
        </Link>

        <Link
          to="#"
          className="block p-3 rounded-xl hover:bg-slate-800 transition"
        >
          🤖 AI Assistant
        </Link>

        <Link
          to="#"
          className="block p-3 rounded-xl hover:bg-slate-800 transition"
        >
          📄 Resume Builder
        </Link>

        <Link
          to="#"
          className="block p-3 rounded-xl hover:bg-slate-800 transition"
        >
          🎤 Mock Interview
        </Link>

        <Link
          to="/learning"
          className="block p-3 rounded-xl hover:bg-slate-800 transition"
        >
          🎓 Learning Hub
        </Link>

      </nav>

      <div className="mt-auto">
        <button className="w-full bg-red-500 hover:bg-red-600 transition rounded-xl py-3 font-semibold">
          Logout
        </button>
      </div>

    </div>
  );
}

export default Sidebar;