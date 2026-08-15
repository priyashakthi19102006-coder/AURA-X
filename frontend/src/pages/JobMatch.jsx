import { useState } from "react";
import API from "../services/api";
import { playSound } from "../services/soundManager";

function asList(value) {
  return Array.isArray(value) ? value : value ? [value] : [];
}

function JobMatch() {
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function analyzeJob() {
    const resumeText = localStorage.getItem("resume_text");

    if (!resumeText) {
      setErrorMessage("Please upload your resume before running a job match.");
      return;
    }

    if (!jobDescription.trim()) {
      setErrorMessage("Paste a job description so AURA X has something to compare.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    playSound("click");

    try {
      const response = await API.post("/job/match", {
        resume_text: resumeText,
        job_description: jobDescription,
      });

      setResult(response.data.result);
      playSound("success");
    } catch (error) {
      console.log(error);
      setErrorMessage(
        error.response?.data?.message ||
          "Unable to analyze this job description. Please check the AI service and try again."
      );
      playSound("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="aura-page min-h-screen bg-slate-950 px-5 py-8 text-white md:px-10">
      <section className="mx-auto max-w-7xl">
        <div className="aura-hero rounded-3xl border border-white/10 p-7 shadow-2xl shadow-slate-950/40 md:p-10">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-amber-200">
            Career Fit
          </p>
          <h1 className="mt-3 text-4xl font-black md:text-5xl">AI Job Match Analyzer</h1>
          <p className="mt-3 max-w-2xl text-slate-300">
            Compare your uploaded resume against a real job description and surface skill gaps, keyword alignment and improvement ideas.
          </p>
        </div>

        <div className="mt-10 grid gap-8 xl:grid-cols-[0.95fr_1.05fr]">
          <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-6 shadow-2xl shadow-slate-950/25 backdrop-blur-xl md:p-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">
                  Job Description
                </p>
                <h2 className="mt-2 text-2xl font-black">Paste or review the role</h2>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-bold text-slate-300">
                {jobDescription.trim().length} chars
              </span>
            </div>

            <textarea
              className="mt-6 min-h-72 w-full resize-y rounded-3xl border border-white/10 bg-slate-950/70 p-5 leading-6 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/15"
              placeholder="Paste the job description here..."
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value)}
            />

            {errorMessage && (
              <div className="mt-5 rounded-2xl border border-rose-400/25 bg-rose-500/10 p-4 text-sm text-rose-100" role="alert">
                {errorMessage}
              </div>
            )}

            <button
              type="button"
              onClick={analyzeJob}
              disabled={loading}
              className="mt-6 inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 px-7 font-bold text-white shadow-xl shadow-cyan-950/30 transition hover:-translate-y-0.5 hover:shadow-cyan-500/20 active:scale-[0.98] disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-700"
            >
              {loading && <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
              {loading ? "Analyzing..." : "Analyze Match"}
            </button>
          </section>

          <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-6 shadow-2xl shadow-slate-950/25 backdrop-blur-xl md:p-8">
            {!result && !loading ? (
              <div className="flex min-h-80 flex-col items-center justify-center text-center">
                <div className="grid h-20 w-20 place-items-center rounded-3xl border border-cyan-300/20 bg-cyan-300/10 text-4xl">
                  🎯
                </div>
                <h2 className="mt-5 text-2xl font-black">Match results will appear here</h2>
                <p className="mt-3 max-w-md text-slate-400">
                  AURA X will show match score, matched skills, missing skills and resume improvements after analysis.
                </p>
              </div>
            ) : loading ? (
              <div className="flex min-h-80 flex-col justify-center">
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">
                  Comparing resume and job description
                </p>
                <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" />
                </div>
              </div>
            ) : (
              <ResultPanel result={result} />
            )}
          </section>
        </div>
      </section>
    </main>
  );
}

function ResultPanel({ result }) {
  const score = Number(result?.match_score) || 0;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-emerald-300/20 bg-emerald-300/[0.06] p-6 text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-300">Match Score</p>
        <p className="mt-4 text-6xl font-black text-emerald-300">{score}%</p>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-300"
            style={{ width: `${Math.min(score, 100)}%` }}
          />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ResultCard title="Matched Skills" items={asList(result?.matched_skills)} tone="success" />
        <ResultCard title="Missing Skills" items={asList(result?.missing_skills)} tone="warning" />
        <ResultCard title="Experience Match" items={asList(result?.experience_match)} />
        <ResultCard title="Keyword Match" items={asList(result?.keyword_match)} />
        <ResultCard title="Recommended Skills" items={asList(result?.recommended_skills)} />
        <ResultCard title="Resume Improvements" items={asList(result?.resume_improvements || result?.suggestions)} />
      </div>
    </div>
  );
}

function ResultCard({ title, items, tone = "default" }) {
  const color = tone === "success" ? "text-emerald-300" : tone === "warning" ? "text-amber-300" : "text-cyan-200";

  return (
    <article className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
      <h3 className={`font-bold ${color}`}>{title}</h3>
      {items.length ? (
        <ul className="mt-4 space-y-3 text-sm text-slate-300">
          {items.map((item, index) => (
            <li key={`${title}-${index}`} className="flex gap-3">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cyan-300" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-slate-500">No details returned.</p>
      )}
    </article>
  );
}

export default JobMatch;
