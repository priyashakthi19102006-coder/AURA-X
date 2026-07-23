import { useState } from "react";
import Editor from "@monaco-editor/react";
import API from "../../services/api";

const languages = ["python", "javascript", "java", "c", "cpp"];
const difficulties = ["easy", "medium", "hard"];

function FeedbackList({ title, items, marker }) {
  if (!items?.length) return null;
  return <section><h4 className="font-semibold">{title}</h4><ul className="mt-2 space-y-1 text-slate-300">{items.map((item, index) => <li key={`${item}-${index}`}>{marker} {item}</li>)}</ul></section>;
}

function ChallengeDetails({ challenge }) {
  if (!challenge) return <div className="rounded-xl border border-slate-700 p-5 text-slate-400">Generate a challenge to begin your interview practice.</div>;
  return <article className="rounded-xl bg-slate-800 p-5 space-y-3"><div className="flex items-start justify-between gap-3"><h3 className="text-xl font-bold">{challenge.title}</h3><span className="rounded-full bg-violet-500/20 px-3 py-1 text-sm capitalize text-violet-200">{challenge.difficulty}</span></div><p className="text-slate-300 whitespace-pre-wrap">{challenge.description}</p><div className="grid gap-3 text-sm md:grid-cols-2"><p><b>Input:</b> {challenge.input_format || "As described in the problem."}</p><p><b>Output:</b> {challenge.output_format || "As described in the problem."}</p><p><b>Constraints:</b> {challenge.constraints || "See problem description."}</p><p><b>Time limit:</b> {challenge.time_limit || 1800} ms</p></div>{challenge.sample_input && <pre className="rounded-lg bg-slate-950 p-3 text-sm"><b>Sample input</b>{`\n${challenge.sample_input}\n\n`}<b>Sample output</b>{`\n${challenge.sample_output || ""}`}</pre>}</article>;
}

function EvaluationResult({ result, onStartNext }) {
  if (!result) return null;
  return <section className="space-y-5 rounded-2xl border border-emerald-500/30 bg-slate-950 p-6"><div><p className={result.passed ? "text-emerald-400" : "text-amber-400"}>{result.passed ? "Challenge Passed ✅" : "Challenge Needs More Work"}</p><p className="mt-2 text-4xl font-bold">{result.score} <span className="text-xl text-slate-400">/ 100</span></p></div><div className="grid grid-cols-2 gap-3 md:grid-cols-3"><p>Correctness<br /><b>{result.correctness}/40</b></p><p>Logic<br /><b>{result.logic}/20</b></p><p>Quality<br /><b>{result.code_quality}/15</b></p><p>Time complexity<br /><b>{result.time_complexity || "—"}</b></p><p>Space complexity<br /><b>{result.space_complexity || "—"}</b></p></div>{result.execution_feedback && <p className="rounded-lg bg-slate-900 p-3 text-slate-300">{result.execution_feedback}</p>}<FeedbackList title="Strengths" items={result.strengths} marker="✔" /><FeedbackList title="Needs Improvement" items={result.weaknesses} marker="•" /><FeedbackList title="Suggestions" items={result.suggestions} marker="→" />{result.next_challenge && <div className="rounded-xl bg-violet-500/10 p-4"><p className="text-sm text-violet-200">Recommended Next</p><p className="font-semibold">{result.next_challenge}</p><button onClick={onStartNext} className="mt-3 rounded-lg bg-violet-600 px-4 py-2">Start</button></div>}{result.recommendation && <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4"><p className="font-semibold">Career Growth Recommendation</p><p className="mt-1 text-slate-300">{result.recommendation.message}</p><p className="mt-2">Lesson: {result.recommendation.recommended_lesson}</p><p>Practice: {result.recommendation.recommended_practice}</p><p>Quiz: {result.recommendation.recommended_quiz}</p></div>}</section>;
}

export default function CodingPlayground() {
  const [language, setLanguage] = useState("python");
  const [difficulty, setDifficulty] = useState("medium");
  const [challenge, setChallenge] = useState(null);
  const [code, setCode] = useState("def solve():\n    pass\n");
  const [result, setResult] = useState(null);
  const [output, setOutput] = useState("");
  const [aiText, setAiText] = useState("");
  const [history, setHistory] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || "null");

  async function loadActivity() {
    try {
      const requests = [API.get("/playground/leaderboard")];
      if (user?.id) requests.push(API.get(`/playground/history/${user.id}`));
      const responses = await Promise.all(requests);
      setLeaderboard(responses[0].data.leaderboard || []);
      if (responses[1]) setHistory(responses[1].data.history || []);
    } catch { /* The core challenge flow remains usable without history. */ }
  }

  async function generateChallenge() {
    setLoading(true); setResult(null); setAiText(""); setOutput("");
    try {
      const response = await API.post("/playground/challenge", { language, difficulty });
      setChallenge(response.data); setCode(response.data.starter_code || ""); loadActivity();
    } catch (error) { setOutput(error.response?.data?.error || "Unable to generate a challenge. Start the AI service and try again."); }
    finally { setLoading(false); }
  }

  async function submitChallenge() {
    if (!challenge) { setOutput("Generate a challenge before submitting."); return; }
    setLoading(true); setAiText("");
    try {
      const response = await API.post("/playground/evaluate", { challenge, language, code, user_id: user?.id });
      setResult(response.data); setOutput(user?.id ? "Your submission was saved to history." : "Sign in to save this submission to your history.");
      loadActivity();
    } catch (error) { setOutput(error.response?.data?.error || "Unable to evaluate this solution."); }
    finally { setLoading(false); }
  }

  async function runCode() {
    setLoading(true); setAiText("");
    try { const response = await API.post("/playground/run", { language, code }); setOutput(response.data.output); }
    catch { setOutput("Unable to run code. Start the Flask backend and try again."); }
    finally { setLoading(false); }
  }

  async function requestAi(action) {
    setLoading(true); setAiText("");
    try {
      const response = await API.post(`/playground/${action}`, { language, code });
      if (action === "optimize") { setCode(response.data.optimized_code || code); setAiText((response.data.improvements || []).join("\n")); }
      else setAiText(response.data.explanation);
    } catch (error) { setAiText(error.response?.data?.error || `Unable to ${action} code.`); }
    finally { setLoading(false); }
  }

  return <div className="space-y-6 rounded-2xl bg-slate-900 p-8 shadow-lg"><div><h2 className="text-2xl font-bold">AI Coding Playground</h2><p className="mt-1 text-slate-400">Practice interview challenges and receive structured AI feedback.</p></div><div className="grid gap-4 md:grid-cols-3"><select className="rounded-xl bg-slate-800 p-3" value={language} onChange={(event) => setLanguage(event.target.value)}>{languages.map((item) => <option key={item} value={item}>{item === "cpp" ? "C++" : item[0].toUpperCase() + item.slice(1)}</option>)}</select><select className="rounded-xl bg-slate-800 p-3 capitalize" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>{difficulties.map((item) => <option key={item} value={item}>{item}</option>)}</select><button onClick={generateChallenge} disabled={loading} className="rounded-xl bg-violet-600 px-5 py-3 font-semibold disabled:opacity-60">{loading ? "Working..." : "Generate Challenge"}</button></div><ChallengeDetails challenge={challenge} /><Editor height="380px" theme="vs-dark" language={language === "cpp" ? "cpp" : language} value={code} onChange={(value) => setCode(value || "")} /><div className="flex flex-wrap gap-3"><button onClick={runCode} disabled={loading} className="rounded-xl bg-blue-600 px-5 py-3 disabled:opacity-60">Run Code</button><button onClick={() => requestAi("explain")} disabled={loading} className="rounded-xl bg-violet-600 px-5 py-3 disabled:opacity-60">AI Explain</button><button onClick={() => requestAi("optimize")} disabled={loading} className="rounded-xl bg-violet-600 px-5 py-3 disabled:opacity-60">AI Optimize</button><button onClick={submitChallenge} disabled={!challenge || loading} className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold disabled:opacity-60">Submit to AI Judge</button></div>{output && <pre className="whitespace-pre-wrap rounded-xl bg-slate-950 p-4 text-slate-300">{output}</pre>}{aiText && <aside className="rounded-xl border border-violet-500/30 bg-slate-950 p-5"><h3 className="font-semibold">AI Assistant</h3><pre className="mt-3 whitespace-pre-wrap font-sans text-slate-300">{aiText}</pre></aside>}<EvaluationResult result={result} onStartNext={generateChallenge} /><div className="grid gap-6 md:grid-cols-2"><section><h3 className="font-semibold">Submission History</h3><div className="mt-3 space-y-2">{history.length ? history.map((item) => <p key={item.id} className="rounded-xl bg-slate-800 p-3">{item.challenge_id || "Saved solution"} · {item.language} {item.score !== null && item.score !== undefined ? `· ${item.score}/100` : ""}</p>) : <p className="text-slate-400">Sign in and submit a challenge to track improvement.</p>}</div></section><section><h3 className="font-semibold">Leaderboard</h3><div className="mt-3 space-y-2">{leaderboard.map((entry, index) => <p key={entry.user_id} className="rounded-xl bg-slate-800 p-3">#{index + 1} User {entry.user_id} — {entry.solved} solved</p>)}</div></section></div></div>;
}
