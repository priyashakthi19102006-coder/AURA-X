import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import ProgressBar from "../components/ui/ProgressBar";
import Loader from "../components/ui/Loader";
import { playSound } from "../services/soundManager";
import {
  createHackathonProject,
  fetchAptitudeDashboard,
  fetchAptitudeQuestions,
  fetchCareerSummary,
  fetchHackathonMatches,
  fetchHackathonProjects,
  fetchStudyMatches,
  fetchXpProfile,
  getCurrentUser,
  saveHackathonProfile,
  saveStudyProfile,
  scanProjectCredibility,
  sendStudyConnection,
  submitAptitudeAttempt,
} from "../services/careerUniverse";

const topics = [
  "Percentages",
  "Profit & Loss",
  "Time & Work",
  "Probability",
  "Logical Reasoning",
  "Number Systems",
  "Ratios",
  "Averages",
];

const featureTabs = [
  { mode: "xp", label: "AURA XP", path: "/aura-xp" },
  { mode: "aptitude", label: "Aptitude Arena", path: "/aptitude" },
  { mode: "hackathon", label: "Hackathon Hub", path: "/hackathon" },
  { mode: "scanner", label: "Project Scanner", path: "/project-scanner" },
  { mode: "study", label: "Study Buddy", path: "/study-buddy" },
];

function initialProfile(name = "") {
  return {
    name,
    college: "",
    skills: "AI/ML, Frontend, Backend",
    languages: "Python, JavaScript",
    preferred_role: "Full-stack builder",
    experience_level: "Intermediate",
    availability: "Evenings",
    interests: "AI tools, education, productivity",
  };
}

export default function CareerUniverse({ mode = "xp" }) {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const userId = user.id;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    async function loadSummary() {
      if (!userId) {
        setError("Please log in to use AURA X Career Universe.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setSummary(await fetchCareerSummary(userId));
      } catch {
        setError("Career Universe could not load right now. Please retry.");
      } finally {
        setLoading(false);
      }
    }
    loadSummary();
  }, [userId, mode]);

  const title = featureTabs.find((item) => item.mode === mode)?.label || "AURA XP";

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <Topbar />
        <main className="aura-page p-5 pt-8 md:p-10">
          <section className="aura-hero rounded-3xl border border-white/10 p-7 shadow-2xl shadow-slate-950/40 md:p-10">
            <div className="relative z-10">
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-cyan-200">
                AURA X Career Universe
              </p>
              <h1 className="mt-3 text-4xl font-black sm:text-5xl">{title}</h1>
              <p className="mt-4 max-w-2xl text-slate-300">
                Learn, build, prove, connect, and grow with persistent progress across the platform.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                {featureTabs.map((tab) => (
                  <button
                    key={tab.mode}
                    type="button"
                    onClick={() => {
                      playSound("navigate");
                      navigate(tab.path);
                    }}
                    className={`rounded-xl border px-4 py-2 text-sm font-bold transition ${
                      mode === tab.mode
                        ? "border-cyan-300/45 bg-cyan-300/15 text-cyan-100"
                        : "border-white/10 bg-white/[0.05] text-slate-300 hover:border-cyan-300/30 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {loading && (
            <Card className="mt-8">
              <Loader />
            </Card>
          )}

          {!loading && error && <StateCard title="Could not load" message={error} />}

          {!loading && !error && (
            <>
              <SummaryStrip summary={summary} />
              {mode === "xp" && <XpView userId={userId} />}
              {mode === "aptitude" && <AptitudeView userId={userId} />}
              {mode === "hackathon" && <HackathonView user={user} />}
              {mode === "scanner" && <ScannerView userId={userId} />}
              {mode === "study" && <StudyBuddyView user={user} />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function SummaryStrip({ summary }) {
  const xp = summary?.xp || {};
  const nextLevel = xp.next_level_xp || 500;
  const progress = nextLevel ? Math.min(100, Math.round(((xp.xp || 0) / nextLevel) * 100)) : 0;

  return (
    <section className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
      <Metric title="AURA Level" value={xp.level || 1} detail={`${xp.xp || 0} XP`} />
      <Metric title="XP Progress" value={`${progress}%`} detail={`${nextLevel - (xp.xp || 0)} XP to next`} />
      <Metric title="Aptitude" value={`${summary?.aptitude?.accuracy || 0}%`} detail="average accuracy" />
      <Metric title="Hackathon" value={summary?.hackathon?.active_projects || 0} detail="active projects" />
      <Metric title="Study Buddy" value={summary?.study_buddy?.matches || 0} detail="compatible matches" />
    </section>
  );
}

function Metric({ title, value, detail }) {
  return (
    <Card className="min-h-36 p-5">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{title}</p>
      <p className="mt-3 text-3xl font-black text-cyan-100">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{detail}</p>
    </Card>
  );
}

function XpView({ userId }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchXpProfile(userId)
      .then(setProfile)
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return <Card className="mt-8"><Loader /></Card>;

  const next = profile?.next_level_xp || 500;
  const progress = Math.min(100, Math.round(((profile?.xp || 0) / next) * 100));

  return (
    <section className="mt-10 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <Card>
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-violet-200">AURA XP Core</p>
            <h2 className="mt-2 text-3xl font-black">Level {profile?.level || 1}</h2>
            <p className="mt-2 text-slate-400">{profile?.streak || 0} day streak active</p>
          </div>
          <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 px-5 py-4 text-right">
            <p className="text-4xl font-black text-cyan-100">{profile?.xp || 0}</p>
            <p className="text-sm text-slate-300">total XP</p>
          </div>
        </div>
        <div className="mt-8">
          <ProgressBar value={progress} />
          <p className="mt-3 text-sm text-slate-400">{next - (profile?.xp || 0)} XP needed for next level</p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {(profile?.achievements || []).length ? (
            profile.achievements.map((achievement) => (
              <GlowBadge key={achievement.code} title={achievement.title} detail={achievement.description} />
            ))
          ) : (
            <StateCard title="No badges yet" message="Complete activities to unlock achievements." compact />
          )}
        </div>
      </Card>
      <Card>
        <h2 className="text-2xl font-bold">Leaderboard</h2>
        <div className="mt-5 space-y-3">
          {(profile?.leaderboard || []).map((item) => (
            <div key={`${item.rank}-${item.name}`} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <div>
                <p className="font-bold">#{item.rank} {item.name}</p>
                <p className="text-sm text-slate-400">Level {item.level}</p>
              </div>
              <p className="font-black text-cyan-200">{item.xp} XP</p>
            </div>
          ))}
          {!(profile?.leaderboard || []).length && <StateCard title="Leaderboard warming up" message="Earn XP to appear here." compact />}
        </div>
      </Card>
      <Card className="xl:col-span-2">
        <h2 className="text-2xl font-bold">Activity History</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {(profile?.transactions || []).map((item, index) => (
            <div key={`${item.created_at}-${index}`} className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <p className="font-bold text-cyan-100">+{item.xp} XP</p>
              <p className="mt-1 text-sm text-slate-300">{item.description || item.activity_type}</p>
              <p className="mt-2 text-xs text-slate-500">{item.created_at}</p>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}

function AptitudeView({ userId }) {
  const [dashboard, setDashboard] = useState(null);
  const [topic, setTopic] = useState("Percentages");
  const [difficulty, setDifficulty] = useState("Easy");
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    const [stats, nextQuestions] = await Promise.all([
      fetchAptitudeDashboard(userId),
      fetchAptitudeQuestions(topic, difficulty),
    ]);
    setDashboard(stats);
    setQuestions(nextQuestions);
    setAnswers({});
    setResult(null);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchAptitudeDashboard(userId),
      fetchAptitudeQuestions(topic, difficulty),
    ]).then(([stats, nextQuestions]) => {
      if (!active) return;
      setDashboard(stats);
      setQuestions(nextQuestions);
      setAnswers({});
      setResult(null);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [userId, topic, difficulty]);

  async function submit() {
    setBusy(true);
    try {
      const nextResult = await submitAptitudeAttempt({ user_id: userId, topic, difficulty, answers });
      setResult(nextResult);
      playSound(nextResult?.xp?.leveled_up ? "complete" : "success");
      setDashboard(await fetchAptitudeDashboard(userId));
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Card className="mt-8"><Loader /></Card>;

  return (
    <section className="mt-10 grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <Card>
        <h2 className="text-2xl font-bold">Aptitude Dashboard</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
          <Metric title="Accuracy" value={`${dashboard?.accuracy || 0}%`} detail="across all attempts" />
          <Metric title="Solved" value={dashboard?.questions_solved || 0} detail="questions completed" />
          <Metric title="Practice Next" value={dashboard?.recommended_topic || "Percentages"} detail="weak-topic recommendation" />
        </div>
        <div className="mt-6">
          <label className="text-sm font-bold text-slate-300">Topic</label>
          <select value={topic} onChange={(event) => setTopic(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-white">
            {topics.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {["Easy", "Medium", "Hard"].map((item) => (
            <button key={item} type="button" onClick={() => setDifficulty(item)} className={`rounded-xl border px-3 py-2 text-sm font-bold ${difficulty === item ? "border-cyan-300/50 bg-cyan-300/15" : "border-white/10 bg-white/[0.04]"}`}>
              {item}
            </button>
          ))}
        </div>
      </Card>
      <Card>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold">{topic} Practice</h2>
            <p className="mt-1 text-sm text-slate-400">Timed test style with instant analysis after submission.</p>
          </div>
          <Button variant="secondary" onClick={load}>New Set</Button>
        </div>
        <div className="mt-6 space-y-5">
          {questions.map((question, index) => (
            <div key={question.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <p className="text-sm font-bold text-cyan-200">Question {index + 1}</p>
              <p className="mt-2 font-semibold">{question.question}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {question.options.map((option, optionIndex) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setAnswers((current) => ({ ...current, [question.id]: optionIndex }))}
                    className={`rounded-xl border p-3 text-left text-sm transition ${
                      answers[question.id] === optionIndex
                        ? "border-cyan-300/50 bg-cyan-300/12 text-white"
                        : "border-white/10 bg-slate-950/50 text-slate-300 hover:border-white/20"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button disabled={busy || !questions.length} onClick={submit}>Submit Test</Button>
          <p className="text-sm text-slate-400">{Object.keys(answers).length}/{questions.length} answered</p>
        </div>
        {result && <ResultPanel result={result} />}
      </Card>
    </section>
  );
}

function ResultPanel({ result }) {
  return (
    <div className="mt-8 rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-2xl font-black">{result.score}/{result.total} correct</h3>
          <p className="text-slate-300">{result.accuracy}% accuracy</p>
        </div>
        <div className="rounded-xl bg-slate-950/60 px-4 py-3 font-black text-cyan-100">
          +{result.xp?.xp_awarded || 0} XP {result.xp?.leveled_up ? "LEVEL UP!" : ""}
        </div>
      </div>
      <div className="mt-5 space-y-3">
        {result.analysis.map((item) => (
          <div key={item.id} className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
            <p className={item.correct ? "text-emerald-300" : "text-rose-300"}>{item.correct ? "Correct" : "Needs review"}</p>
            <p className="mt-1 text-sm text-slate-300">{item.explanation}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function HackathonView({ user }) {
  const userId = user.id;
  const [profile, setProfile] = useState(initialProfile(user.name));
  const [project, setProject] = useState({ title: "", problem_statement: "" });
  const [matches, setMatches] = useState([]);
  const [projects, setProjects] = useState([]);
  const [message, setMessage] = useState("");

  async function refresh() {
    const [nextMatches, nextProjects] = await Promise.all([
      fetchHackathonMatches(userId),
      fetchHackathonProjects(userId),
    ]);
    setMatches(nextMatches);
    setProjects(nextProjects);
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchHackathonMatches(userId),
      fetchHackathonProjects(userId),
    ]).then(([nextMatches, nextProjects]) => {
      if (!active) return;
      setMatches(nextMatches);
      setProjects(nextProjects);
    });
    return () => {
      active = false;
    };
  }, [userId]);

  async function saveProfile() {
    await saveHackathonProfile({ user_id: userId, ...profile });
    setMessage("Hackathon profile saved. Compatibility matching is refreshed.");
    playSound("success");
    refresh();
  }

  async function createProject() {
    if (!project.title.trim()) return;
    await createHackathonProject({ user_id: userId, ...project });
    setProject({ title: "", problem_statement: "" });
    setMessage("Hackathon workspace created with prep checklist.");
    playSound("complete");
    refresh();
  }

  return (
    <section className="mt-10 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <h2 className="text-2xl font-bold">Team Builder Profile</h2>
        <FormGrid values={profile} onChange={setProfile} fields={[
          ["name", "Name"], ["college", "College"], ["skills", "Skills"], ["languages", "Programming languages"],
          ["preferred_role", "Preferred role"], ["experience_level", "Experience"], ["availability", "Availability"], ["interests", "Hackathon interests"],
        ]} />
        <Button className="mt-5" onClick={saveProfile}>Save Profile</Button>
        {message && <p className="mt-4 rounded-xl border border-emerald-300/20 bg-emerald-300/10 p-3 text-sm text-emerald-100">{message}</p>}
      </Card>
      <Card>
        <h2 className="text-2xl font-bold">Find Teammates</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {matches.length ? matches.map((match) => <CompatibilityCard key={match.user_id} item={match} />) : <StateCard title="No teammates yet" message="Ask classmates to create hackathon profiles, then matches will appear here." compact />}
        </div>
      </Card>
      <Card className="xl:col-span-2">
        <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-2xl font-bold">Hackathon Prep Center</h2>
            <input value={project.title} onChange={(event) => setProject({ ...project, title: event.target.value })} placeholder="Project title" className="mt-5 w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-white" />
            <textarea value={project.problem_statement} onChange={(event) => setProject({ ...project, problem_statement: event.target.value })} placeholder="Problem statement" rows={5} className="mt-3 w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-white" />
            <Button className="mt-4" onClick={createProject}>Create Workspace</Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {projects.map((item) => (
              <div key={item.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <p className="text-sm font-bold text-cyan-200">{item.stage}</p>
                <h3 className="mt-2 text-xl font-bold">{item.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-slate-400">{item.problem_statement || "No problem statement yet."}</p>
                <div className="mt-4 space-y-2">
                  {item.checklist.map((check) => (
                    <p key={check.label} className={check.done ? "text-emerald-300" : "text-slate-400"}>{check.done ? "Done" : "Todo"}: {check.label}</p>
                  ))}
                </div>
              </div>
            ))}
            {!projects.length && <StateCard title="No workspaces" message="Create your first hackathon project workspace." compact />}
          </div>
        </div>
      </Card>
    </section>
  );
}

function ScannerView({ userId }) {
  const [form, setForm] = useState({
    title: "",
    problem_statement: "",
    description: "",
    features: "",
    technologies: "",
    architecture: "",
    github_url: "",
    demo_url: "",
    dataset: "",
    model: "",
    deployment: "",
  });
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  async function scan() {
    setBusy(true);
    try {
      const response = await scanProjectCredibility({ user_id: userId, ...form });
      setResult(response.result);
      playSound("success");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-10 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <h2 className="text-2xl font-bold">Project Credibility Scanner</h2>
        <FormGrid values={form} onChange={setForm} fields={[
          ["title", "Project title"], ["problem_statement", "Problem statement"], ["description", "Description"],
          ["features", "Features"], ["technologies", "Technologies"], ["architecture", "Architecture"],
          ["github_url", "GitHub URL"], ["demo_url", "Demo URL"], ["dataset", "Dataset"], ["model", "AI/ML model"], ["deployment", "Deployment"],
        ]} textarea />
        <Button className="mt-5" disabled={busy || !form.title.trim()} onClick={scan}>{busy ? "Scanning..." : "Analyze Credibility"}</Button>
      </Card>
      <Card>
        <h2 className="text-2xl font-bold">Score Visualization</h2>
        {result ? (
          <>
            <div className="mt-6 grid place-items-center rounded-3xl border border-cyan-300/20 bg-cyan-300/10 p-8">
              <p className="text-6xl font-black text-cyan-100">{result.overall}</p>
              <p className="mt-2 text-slate-300">overall credibility score</p>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {Object.entries(result.scores).map(([key, value]) => <ScoreRow key={key} label={key.replaceAll("_", " ")} value={value} />)}
            </div>
            <h3 className="mt-7 font-bold text-rose-200">Potential issues</h3>
            <div className="mt-3 space-y-2">{(result.issues.length ? result.issues : ["No major credibility issues detected."]).map((item) => <p key={item} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-slate-300">{item}</p>)}</div>
            <h3 className="mt-7 font-bold text-cyan-200">How to improve</h3>
            <div className="mt-3 space-y-2">{result.recommendations.map((item) => <p key={item} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-slate-300">{item}</p>)}</div>
          </>
        ) : (
          <StateCard title="Ready to scan" message="Enter real project evidence. GitHub URLs are stored as evidence, but no external repository analysis is faked." compact />
        )}
      </Card>
    </section>
  );
}

function StudyBuddyView({ user }) {
  const userId = user.id;
  const [profile, setProfile] = useState({
    subjects: "Data structures, Aptitude, AI",
    skills: "JavaScript, Python",
    goals: "Placement prep, project building",
    study_time: "Evenings",
    learning_style: "Practice-first",
    current_level: "Intermediate",
    target_level: "Advanced",
    college: "",
    language: "English",
    preference: "Online",
    availability: "Weekdays",
  });
  const [matches, setMatches] = useState([]);
  const [message, setMessage] = useState("");

  async function refresh() {
    setMatches(await fetchStudyMatches(userId));
  }

  useEffect(() => {
    let active = true;
    fetchStudyMatches(userId).then((nextMatches) => {
      if (!active) return;
      setMatches(nextMatches);
    });
    return () => {
      active = false;
    };
  }, [userId]);

  async function saveProfile() {
    await saveStudyProfile({ user_id: userId, ...profile });
    setMessage("Study profile saved. Matches refreshed.");
    playSound("success");
    refresh();
  }

  async function connect(receiverId) {
    await sendStudyConnection({ user_id: userId, receiver_id: receiverId });
    setMessage("Connection request sent.");
    playSound("complete");
  }

  return (
    <section className="mt-10 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <h2 className="text-2xl font-bold">Study Profile</h2>
        <FormGrid values={profile} onChange={setProfile} fields={[
          ["subjects", "Subjects"], ["skills", "Skills"], ["goals", "Learning goals"], ["study_time", "Preferred time"],
          ["learning_style", "Learning style"], ["current_level", "Current level"], ["target_level", "Target level"],
          ["college", "College"], ["language", "Language"], ["preference", "Online/offline"], ["availability", "Availability"],
        ]} />
        <Button className="mt-5" onClick={saveProfile}>Save Study Profile</Button>
        {message && <p className="mt-4 rounded-xl border border-emerald-300/20 bg-emerald-300/10 p-3 text-sm text-emerald-100">{message}</p>}
      </Card>
      <Card>
        <h2 className="text-2xl font-bold">Recommended Buddies</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {matches.length ? matches.map((match) => <CompatibilityCard key={match.user_id} item={match} cta="Connect" onAction={() => connect(match.user_id)} />) : <StateCard title="No buddies yet" message="Create your profile and invite classmates to join AURA X." compact />}
        </div>
      </Card>
    </section>
  );
}

function FormGrid({ values, onChange, fields, textarea = false }) {
  return (
    <div className="mt-5 grid gap-4 md:grid-cols-2">
      {fields.map(([key, label]) => {
        const Component = textarea && ["problem_statement", "description", "features", "architecture", "deployment"].includes(key) ? "textarea" : "input";
        return (
          <label key={key} className={Component === "textarea" ? "md:col-span-2" : ""}>
            <span className="text-sm font-bold text-slate-300">{label}</span>
            <Component
              value={values[key] || ""}
              onChange={(event) => onChange({ ...values, [key]: event.target.value })}
              rows={Component === "textarea" ? 4 : undefined}
              className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-white placeholder:text-slate-500"
            />
          </label>
        );
      })}
    </div>
  );
}

function CompatibilityCard({ item, cta, onAction }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold">{item.name || "AURA Student"}</h3>
          <p className="mt-1 text-sm text-slate-400">{item.preferred_role || item.learning_style || item.college || "Study partner"}</p>
        </div>
        <div className="rounded-xl border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-center">
          <p className="text-xl font-black text-cyan-100">{item.compatibility}%</p>
          <p className="text-[11px] text-slate-400">match</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {(item.skills || item.subjects || []).slice(0, 5).map((skill) => (
          <span key={skill} className="rounded-full border border-white/10 bg-slate-950/70 px-3 py-1 text-xs text-slate-300">{skill}</span>
        ))}
      </div>
      {cta && <Button className="mt-5 w-full" onClick={onAction}>{cta}</Button>}
    </div>
  );
}

function ScoreRow({ label, value }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="capitalize text-slate-300">{label}</p>
        <p className="font-black text-cyan-100">{value}</p>
      </div>
      <div className="mt-3"><ProgressBar value={value} /></div>
    </div>
  );
}

function GlowBadge({ title, detail }) {
  return (
    <div className="rounded-2xl border border-violet-300/20 bg-violet-300/10 p-4">
      <p className="font-black text-violet-100">{title}</p>
      <p className="mt-2 text-sm text-slate-300">{detail}</p>
    </div>
  );
}

function StateCard({ title, message, compact = false }) {
  return (
    <div className={`rounded-2xl border border-dashed border-white/10 bg-white/[0.04] text-center ${compact ? "p-5" : "mt-8 p-8"}`}>
      <h3 className="font-bold text-white">{title}</h3>
      <p className="mt-2 text-sm text-slate-400">{message}</p>
    </div>
  );
}
