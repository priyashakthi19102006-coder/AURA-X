import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import ProgressBar from "../components/ui/ProgressBar";
import Loader from "../components/ui/Loader";
import { playSound } from "../services/soundManager";
import { fetchCareerSummary } from "../services/careerUniverse";

function useCountUp(value, duration = 650) {
  const target = Number(value) || 0;
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let frameId;
    const start = performance.now();

    function update(now) {
      const progress = reduceMotion || target === 0 ? 1 : Math.min((now - start) / duration, 1);
      setDisplayValue(Math.round(target * progress));

      if (progress < 1) {
        frameId = requestAnimationFrame(update);
      }
    }

    frameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration]);

  return displayValue;
}

function getUserName() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null") || {};
    return user.name || user.email?.split("@")[0] || "Student";
  } catch {
    return "Student";
  }
}

function Dashboard() {
  const navigate = useNavigate();
  const userName = getUserName();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    latest_ats_score: 0,
    resume_count: 0,
    interview_count: 0,
    latest_job_match: 0,
  });
  const [quizSummary, setQuizSummary] = useState({
    lesson: "No quiz attempts yet",
    bestScore: null,
    attempts: 0,
  });
  const [careerSummary, setCareerSummary] = useState(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const user = JSON.parse(localStorage.getItem("user") || "null");

        if (!user?.id) {
          return;
        }

        const response = await API.get(`/dashboard/stats?user_id=${user.id}`);

        if (response.data?.stats) {
          setStats(response.data.stats);
        }

        const quizResponse = await API.get(`/quiz/history/${user.id}`);
        const history = quizResponse.data?.history || [];

        if (history.length) {
          const bestScore = Math.max(
            ...history.map((attempt) =>
              Math.round((attempt.score / attempt.total_questions) * 100)
            )
          );

          setQuizSummary({
            lesson: history[0].lesson,
            bestScore,
            attempts: history.length,
          });
        }

        setCareerSummary(await fetchCareerSummary(user.id));
      } catch (error) {
        console.log(error);
        playSound("error");
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  const quickActions = useMemo(
    () => [
      {
        icon: "🤖",
        accent: "ai",
        title: "AI Assistant",
        description: "Chat with AURA X",
        path: "/chat",
      },
      {
        icon: "📄",
        accent: "resume",
        title: "Resume Builder",
        description: "ATS resume analysis",
        path: "/resume",
      },
      {
        icon: "🎤",
        accent: "interview",
        title: "Mock Interview",
        description: "Practice interviews",
        path: "/interview",
      },
      {
        icon: "🎯",
        accent: "match",
        title: "Job Match",
        description: "Compare resume with jobs",
        path: "/job-match",
      },
      {
        icon: "📚",
        accent: "learning",
        title: "Learning Hub",
        description: "Learn with AI",
        path: "/learning",
      },
      {
        icon: "🧪",
        accent: "lab",
        title: "Virtual Lab",
        description: "Interactive practical laboratories",
        path: "/virtual-lab",
      },
      {
        icon: "✉️",
        accent: "cover",
        title: "Cover Letter",
        description: "Generate professional cover letters",
        path: "/cover-letter",
      },
      {
        icon: "XP",
        accent: "xp",
        title: "AURA XP",
        description: "Level up with persistent progress",
        path: "/aura-xp",
      },
      {
        icon: "AP",
        accent: "aptitude",
        title: "Aptitude Arena",
        description: "Practice placement questions",
        path: "/aptitude",
      },
      {
        icon: "HH",
        accent: "hackathon",
        title: "Hackathon Hub",
        description: "Build teams and prep projects",
        path: "/hackathon",
      },
      {
        icon: "PS",
        accent: "scanner",
        title: "Project Scanner",
        description: "Check project credibility",
        path: "/project-scanner",
      },
      {
        icon: "SB",
        accent: "buddy",
        title: "Study Buddy",
        description: "Find compatible learning partners",
        path: "/study-buddy",
      },
    ],
    []
  );

  const careerUniverseCards = useMemo(
    () => [
      {
        title: "AURA XP",
        value: `Level ${careerSummary?.xp?.level || 1}`,
        detail: `${careerSummary?.xp?.xp || 0} XP`,
        path: "/aura-xp",
        accent: "xp",
        icon: "XP",
      },
      {
        title: "Aptitude",
        value: `${careerSummary?.aptitude?.accuracy || 0}%`,
        detail: `${careerSummary?.aptitude?.questions_solved || 0} questions solved`,
        path: "/aptitude",
        accent: "aptitude",
        icon: "AP",
      },
      {
        title: "Hackathon",
        value: careerSummary?.hackathon?.active_projects || 0,
        detail: `${careerSummary?.hackathon?.matches || 0} teammate matches`,
        path: "/hackathon",
        accent: "hackathon",
        icon: "HH",
      },
      {
        title: "Credibility",
        value: `${careerSummary?.project_scanner?.best_score || 0}/100`,
        detail: `${careerSummary?.project_scanner?.scan_count || 0} scans`,
        path: "/project-scanner",
        accent: "scanner",
        icon: "PS",
      },
      {
        title: "Study Buddy",
        value: careerSummary?.study_buddy?.matches || 0,
        detail: "compatible buddies",
        path: "/study-buddy",
        accent: "buddy",
        icon: "SB",
      },
    ],
    [careerSummary]
  );

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <Topbar />

        <main className="aura-page p-5 pt-8 md:p-10">
          <section className="aura-hero dashboard-hero rounded-3xl border border-white/10 p-7 shadow-2xl shadow-slate-950/40 md:p-10">
            <div className="relative z-10 max-w-3xl">
              <span className="rounded-full border border-cyan-300/25 bg-cyan-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-cyan-200">
                AI-powered student command center
              </span>
              <div className="mt-6">
                <p className="text-sm font-bold uppercase tracking-[0.26em] text-slate-300">
                  Dashboard
                </p>
                <h1 className="mt-3 text-4xl font-black text-white sm:text-5xl">
                  Welcome back to <span className="aura-gradient-text">AURA X</span>
                </h1>
                <p className="mt-4 max-w-2xl text-lg text-slate-300">
                  Launch the tools students use most often.
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Signed in as {userName}
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button onClick={() => navigate("/chat")}>Ask AURA X</Button>
                <Button variant="secondary" onClick={() => navigate("/virtual-lab")}>
                  Open Virtual Lab
                </Button>
              </div>
            </div>
          </section>

          {loading ? (
            <Card className="mt-10">
              <Loader />
            </Card>
          ) : (
            <>
              <section className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard title="ATS Score" value={stats.latest_ats_score} suffix="%" accent="emerald" icon="ATS" />
                <StatCard title="Job Match" value={stats.latest_job_match} suffix="%" accent="amber" icon="JOB" />
                <StatCard title="Interviews" value={stats.interview_count} accent="blue" icon="INT" />
                <StatCard title="AI Status" value="Ready" accent="cyan" icon="AI" status />
              </section>

              <Card className="mt-10 p-6">
                <div className="grid gap-6 lg:grid-cols-[1fr_auto_auto_auto] lg:items-center">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-300">
                      Today's Quiz
                    </p>
                    <h2 className="mt-2 text-2xl font-bold">{quizSummary.lesson}</h2>
                    {quizSummary.bestScore === null && (
                      <p className="mt-2 text-sm text-slate-400">
                        No quiz attempt yet. Start one when you are ready.
                      </p>
                    )}
                  </div>

                  <QuizMetric
                    label="Best Score"
                    value={quizSummary.bestScore === null ? "0%" : `${quizSummary.bestScore}%`}
                  />
                  <QuizMetric label="Attempts" value={quizSummary.attempts} />
                  <Button onClick={() => navigate("/quiz")}>Continue Quiz</Button>
                </div>
              </Card>

              <section className="mt-14">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-3xl font-bold">AURA X Career Universe</h2>
                    <p className="mt-2 text-slate-400">
                      Live progress from your learning, building, proving, and connection tools.
                    </p>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-5">
                  {careerUniverseCards.map((card) => (
                    <CareerUniverseCard
                      key={card.path}
                      {...card}
                      onClick={() => navigate(card.path)}
                    />
                  ))}
                </div>
              </section>

              <section className="mt-14">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-3xl font-bold">Quick Actions</h2>
                    <p className="mt-2 text-slate-400">
                      Launch the tools students use most often.
                    </p>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {quickActions.map((action) => (
                    <FeatureCard
                      key={action.path}
                      {...action}
                      onClick={() => navigate(action.path)}
                    />
                  ))}
                </div>
              </section>

              <section className="mt-14">
                <h2 className="text-3xl font-bold">Career Progress</h2>
                <Card className="mt-8">
                  <ProgressItem title="Resume Uploaded" status="Completed" />
                  <ProgressItem title="Resume Optimized" status="Completed" />
                  <ProgressItem title="Job Match Analysis" status="Completed" />
                  <ProgressItem title="Mock Interview" status="In Progress" />

                  <div className="mt-8">
                    <p className="mb-3 text-slate-400">Overall Career Progress</p>
                    <ProgressBar value={70} />
                  </div>
                </Card>
              </section>

              <section className="mt-14">
                <h2 className="text-3xl font-bold">Recent Activity</h2>
                <Card className="mt-8 space-y-4">
                  <Activity text="Resume uploaded successfully" />
                  <Activity text="ATS score generated" />
                  <Activity text="Resume optimized using AI" />
                  <Activity text="Job Match completed" />
                </Card>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function StatCard({ title, value, suffix = "", accent, icon, status = false }) {
  const countedValue = useCountUp(status ? 0 : value);
  const accentClasses = {
    emerald: "text-emerald-300 from-emerald-400/20 to-cyan-400/10",
    amber: "text-amber-300 from-amber-400/20 to-violet-400/10",
    blue: "text-blue-300 from-blue-400/20 to-cyan-400/10",
    cyan: "text-cyan-300 from-cyan-400/20 to-violet-400/10",
  };

  return (
    <Card className="group min-h-44 p-6">
      <div className="flex items-start justify-between gap-4">
        <div
          className={`grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br text-xs font-black transition-transform duration-300 group-hover:rotate-2 group-hover:scale-105 ${accentClasses[accent]}`}
        >
          {icon}
        </div>
        {status && <span className="mt-1 h-3 w-3 rounded-full bg-cyan-300 aura-glow-dot" />}
      </div>

      <p className="mt-5 text-sm font-semibold uppercase tracking-[0.16em] text-slate-400">
        {title}
      </p>

      <h2 className={`mt-2 text-4xl font-black ${accentClasses[accent]?.split(" ")[0]}`}>
        {status ? "Ready" : `${countedValue}${suffix}`}
      </h2>
    </Card>
  );
}

function FeatureCard({ icon, accent, title, description, onClick }) {
  return (
    <Card
      as="button"
      type="button"
      onClick={() => {
        playSound("navigate");
        onClick?.();
      }}
      className={`quick-action-card quick-action-${accent} group min-h-48 cursor-pointer overflow-hidden p-7 text-left active:scale-[0.98]`}
    >
      <span className="quick-action-edge" aria-hidden="true" />
      <div className="flex items-start justify-between gap-4">
        <span className="quick-action-icon-shell" aria-hidden="true">
          <span className="quick-action-icon">{icon}</span>
          {accent === "lab" && (
            <>
              <span className="quick-action-bubble bubble-one" />
              <span className="quick-action-bubble bubble-two" />
            </>
          )}
          {accent === "interview" && <span className="quick-action-wave" />}
          {accent === "match" && <span className="quick-action-ring" />}
        </span>
        <span className="text-sm font-bold text-cyan-300 transition-transform duration-300 group-hover:translate-x-1">
          Open -&gt;
        </span>
      </div>

      <h3 className="mt-5 text-2xl font-bold">{title}</h3>
      <p className="mt-3 text-slate-400">{description}</p>
    </Card>
  );
}

function CareerUniverseCard({ icon, accent, title, value, detail, onClick }) {
  return (
    <Card
      as="button"
      type="button"
      onClick={() => {
        playSound("navigate");
        onClick?.();
      }}
      className={`quick-action-card quick-action-${accent} group min-h-44 cursor-pointer overflow-hidden p-5 text-left active:scale-[0.98]`}
    >
      <span className="quick-action-edge" aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.08] text-xs font-black text-cyan-100">
          {icon}
        </span>
        <span className="text-sm font-bold text-cyan-300 transition-transform duration-300 group-hover:translate-x-1">
          Open →
        </span>
      </div>
      <h3 className="mt-5 text-lg font-bold">{title}</h3>
      <p className="mt-2 text-3xl font-black text-white">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{detail}</p>
    </Card>
  );
}

function QuizMetric({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-black text-cyan-200">{value}</p>
    </div>
  );
}

function ProgressItem({ title, status }) {
  const completed = status === "Completed";

  return (
    <div className="flex flex-col gap-3 border-b border-white/10 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p>{title}</p>
      <span
        className={`rounded-full px-3 py-1 text-sm font-bold ${
          completed
            ? "bg-emerald-400/10 text-emerald-300"
            : "bg-amber-400/10 text-amber-300"
        }`}
      >
        {completed ? "Completed" : "In Progress"}
      </span>
    </div>
  );
}

function Activity({ text }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.03] p-4">
      <div className="h-3 w-3 rounded-full bg-violet-400 shadow-[0_0_14px_rgba(167,139,250,0.6)]" />
      <p>{text}</p>
    </div>
  );
}

export default Dashboard;
