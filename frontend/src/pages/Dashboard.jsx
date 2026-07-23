import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import Card from "../components/ui/Card";
import SectionTitle from "../components/ui/SectionTitle";
import ProgressBar from "../components/ui/ProgressBar";

function Dashboard() {

  const navigate = useNavigate();
  const [stats, setStats] = useState({
    latest_ats_score: 0,
    resume_count: 0,
    interview_count: 0,
    latest_job_match: 0
  });
  const [quizSummary, setQuizSummary] = useState({
    lesson: "No quiz attempts yet",
    bestScore: "—",
    attempts: 0
  });

  useEffect(() => {

    async function fetchStats() {

      try {

        const user = JSON.parse(localStorage.getItem("user"));

        if (!user?.id) {
          return;
        }

        const response = await API.get(
          `/dashboard/stats?user_id=${user.id}`
        );

        if (response.data?.stats) {
          setStats(response.data.stats);
        }

        const quizResponse = await API.get(`/quiz/history/${user.id}`);
        const history = quizResponse.data?.history || [];

        if (history.length) {
          const bestScore = Math.max(
            ...history.map((attempt) => Math.round(
              (attempt.score / attempt.total_questions) * 100
            ))
          );

          setQuizSummary({
            lesson: history[0].lesson,
            bestScore: `${bestScore}%`,
            attempts: history.length
          });
        }

      } catch (error) {

        console.log(error);

      }

    }

    fetchStats();

  }, []);

  return (

    <div className="flex min-h-screen bg-slate-950 text-white">

      <Sidebar />

      <div className="flex-1">

        <Topbar />

        <div className="p-10">

          {/* Hero */}

          <div className="bg-gradient-to-r from-violet-700 via-indigo-700 to-slate-900 rounded-3xl p-10 shadow-xl">

            <SectionTitle
              title="Welcome to AURA X 👋"
              subtitle="Build resumes, prepare for interviews, analyze jobs and grow your career with AI."
            />

          </div>

          {/* Statistics */}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-10">

            <StatCard
              title="ATS Score"
              value={stats.latest_ats_score}
              color="text-green-400"
              icon="📄"
            />

            <StatCard
              title="Job Match"
              value={`${stats.latest_job_match}%`}
              color="text-yellow-400"
              icon="🎯"
            />

            <StatCard
              title="Interviews"
              value={stats.interview_count}
              color="text-blue-400"
              icon="🎤"
            />

            <StatCard
              title="AI Status"
              value="Ready"
              color="text-emerald-400"
              icon="🤖"
            />

          </div>

          <Card className="mt-10 p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <p className="text-slate-400">Today's Quiz</p>
                <h2 className="text-2xl font-bold mt-2">
                  {quizSummary.lesson}
                </h2>
              </div>

              <div>
                <p className="text-slate-400">Best Score</p>
                <p className="text-2xl font-bold text-green-400 mt-2">
                  {quizSummary.bestScore}
                </p>
              </div>

              <div>
                <p className="text-slate-400">Attempts</p>
                <p className="text-2xl font-bold mt-2">
                  {quizSummary.attempts}
                </p>
              </div>

              <button
                onClick={() => navigate("/quiz")}
                className="bg-violet-600 hover:bg-violet-700 transition px-6 py-3 rounded-xl font-semibold"
              >
                Continue Quiz
              </button>
            </div>
          </Card>

          {/* Quick Actions */}

          <h2 className="text-3xl font-bold mt-14 mb-8">
            🚀 Quick Actions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

            <FeatureCard
              icon="🤖"
              title="AI Assistant"
              description="Chat with AURA X."
              onClick={() => navigate("/chat")}
            />

            <FeatureCard
              icon="📄"
              title="Resume Builder"
              description="ATS Resume Analysis"
              onClick={() => navigate("/resume")}
            />

            <FeatureCard
              icon="🎤"
              title="Mock Interview"
              description="Practice interviews"
              onClick={() => navigate("/interview")}
            />

            <FeatureCard
              icon="🎯"
              title="Job Match"
              description="Compare resume with jobs"
              onClick={() => navigate("/job-match")}
            />

            <FeatureCard
              icon="📚"
              title="Learning Hub"
              description="Learn with AI"
              onClick={() => navigate("/learning")}
            />

            <FeatureCard
              icon="🧪"
              title="Virtual Lab"
              description="Interactive AI Practical Labs with Simulations, Viva, Quizzes and Reports."
              onClick={() => navigate("/virtual-lab")}
            />
            <FeatureCard
              icon="✉"
              title="Cover Letter"
              description="Generate professional cover letters"
              onClick={() => navigate("/cover-letter")}
            />

          </div>

          {/* Progress */}

          <h2 className="text-3xl font-bold mt-14 mb-8">
            📈 Career Progress
          </h2>

          <Card>

            <ProgressItem
              title="Resume Uploaded"
              status="Completed"
            />

            <ProgressItem
              title="Resume Optimized"
              status="Completed"
            />

            <ProgressItem
              title="Job Match Analysis"
              status="Completed"
            />

            <ProgressItem
              title="Mock Interview"
              status="In Progress"
            />

            <div className="mt-8">

              <p className="mb-3 text-slate-400">
                Overall Career Progress
              </p>

              <ProgressBar value={70} />

            </div>

          </Card>

          {/* Activity */}

          <h2 className="text-3xl font-bold mt-14 mb-8">
            🕒 Recent Activity
          </h2>

          <Card className="space-y-4">

            <Activity text="Resume uploaded successfully" />

            <Activity text="ATS score generated" />

            <Activity text="Resume optimized using AI" />

            <Activity text="Job Match completed" />

          </Card>

        </div>

      </div>

    </div>

  );

}

function StatCard({

  title,
  value,
  color,
  icon

}) {

  return (

    <Card className="p-6 hover:scale-105 transition">

      <div className="text-4xl">
        {icon}
      </div>

      <p className="text-slate-400 mt-3">
        {title}
      </p>

      <h2 className={`text-4xl font-bold mt-2 ${color}`}>
        {value}
      </h2>

    </Card>

  );

}

function FeatureCard({

  icon,
  title,
  description,
  onClick

}) {

  return (

    <Card
      onClick={onClick}
      className="cursor-pointer hover:-translate-y-2 p-8"
    >

      <div className="text-5xl">
        {icon}
      </div>

      <h2 className="text-2xl font-bold mt-5">
        {title}
      </h2>

      <p className="text-slate-400 mt-3">
        {description}
      </p>

    </Card>

  );

}

function ProgressItem({

  title,
  status

}) {

  const completed = status === "Completed";

  return (

    <div className="flex justify-between items-center border-b border-slate-800 py-4">

      <p>
        {title}
      </p>

      <span
        className={`font-bold ${completed
            ? "text-green-400"
            : "text-yellow-400"
          }`}
      >
        {completed ? "✅ Completed" : "⏳ In Progress"}
      </span>

    </div>

  );

}

function Activity({

  text

}) {

  return (

    <div className="flex items-center gap-4">

      <div className="w-3 h-3 rounded-full bg-violet-500"></div>

      <p>
        {text}
      </p>

    </div>

  );

}

export default Dashboard;