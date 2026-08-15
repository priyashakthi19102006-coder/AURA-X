import { useEffect, useState } from "react";
import API from "../../services/api";
import { playSound } from "../../services/soundManager";

const progressSteps = [
  "Analyzing resume structure",
  "Extracting keywords",
  "Checking ATS compatibility",
  "Comparing job-readiness signals",
  "Generating recommendations",
];

function normalizeList(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }

  return [];
}

function ResumeOptimizer({ resumeText }) {
  const [optimizedResume, setOptimizedResume] = useState("");
  const [optimizedAnalysis, setOptimizedAnalysis] = useState(null);
  const [optimizationDetails, setOptimizationDetails] = useState({});
  const [improvements, setImprovements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!loading) {
      setStepIndex(0);
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setStepIndex((current) => (current + 1) % progressSteps.length);
    }, 1200);

    return () => window.clearInterval(intervalId);
  }, [loading]);

  async function improveResume() {
    if (!resumeText?.trim()) {
      setErrorMessage("Upload a resume before starting optimization.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    playSound("click");

    try {
      const response = await API.post("/resume/optimize", {
        resume_text: resumeText,
      });

      setOptimizedResume(response.data.optimized_resume || "");
      setImprovements(normalizeList(response.data.improvements));
      setOptimizedAnalysis(response.data.optimized_analysis || null);
      setOptimizationDetails({
        keywordAnalysis: normalizeList(response.data.keyword_analysis),
        missingKeywords: normalizeList(response.data.missing_keywords),
        formattingIssues: normalizeList(response.data.formatting_issues),
        sectionRecommendations: normalizeList(response.data.section_recommendations),
        bulletSuggestions: normalizeList(response.data.bullet_suggestions),
        skillsRecommendations: normalizeList(response.data.skills_recommendations),
      });
      playSound("success");
    } catch (error) {
      console.log(error);
      setErrorMessage(
        error.response?.data?.message ||
          "Resume optimization could not be completed. Please check the AI service configuration and try again."
      );
      playSound("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.035] p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl md:p-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-emerald-300">
            Resume Intelligence
          </p>
          <h2 className="mt-2 text-3xl font-black">Optimize Resume</h2>
          <p className="mt-2 max-w-2xl text-slate-400">
            Generate ATS-aware improvements, keyword guidance and an optimized version of your resume.
          </p>
        </div>

        <button
          type="button"
          onClick={improveResume}
          disabled={loading}
          className="inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-600 px-7 font-bold text-white shadow-xl shadow-cyan-950/30 transition hover:-translate-y-0.5 hover:shadow-cyan-500/20 active:scale-[0.98] disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-700"
        >
          {loading && (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          )}
          {loading ? "Optimizing..." : "Optimize Resume"}
        </button>
      </div>

      {loading && (
        <div className="mt-7 rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.06] p-5">
          <div className="flex items-center justify-between gap-4">
            <p className="font-semibold text-cyan-100">{progressSteps[stepIndex]}</p>
            <span className="text-sm text-slate-400">Working with AURA X</span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-300" />
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="mt-7 rounded-2xl border border-rose-400/25 bg-rose-500/10 p-5 text-rose-100" role="alert">
          <p className="font-bold">Optimization needs attention</p>
          <p className="mt-2 text-sm text-rose-100/85">{errorMessage}</p>
        </div>
      )}

      {optimizedResume && (
        <div className="mt-9 space-y-8">
          {optimizedAnalysis && (
            <div className="rounded-3xl border border-emerald-300/20 bg-emerald-300/[0.06] p-6">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-300">
                ATS Improvement
              </p>
              <div className="mt-5 grid gap-5 sm:grid-cols-3 sm:items-center">
                <ScoreBlock label="Original" value="Before" />
                <div className="text-center text-3xl text-cyan-200">→</div>
                <ScoreBlock
                  label="Optimized"
                  value={`${optimizedAnalysis.ats_score ?? 0}/100`}
                  accent
                />
              </div>
            </div>
          )}

          <div className="grid gap-6 xl:grid-cols-2">
            <DocumentCard title="Original Resume" body={resumeText} />
            <DocumentCard title="AI Optimized Resume" body={optimizedResume} accent />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <InsightCard title="Overall Improvements" items={improvements} />
            <InsightCard title="Keyword Analysis" items={optimizationDetails.keywordAnalysis} />
            <InsightCard title="Missing Keywords" items={optimizationDetails.missingKeywords} tone="warning" />
            <InsightCard title="Formatting Issues" items={optimizationDetails.formattingIssues} tone="warning" />
            <InsightCard title="Section Recommendations" items={optimizationDetails.sectionRecommendations} />
            <InsightCard title="Improved Bullet Suggestions" items={optimizationDetails.bulletSuggestions} />
            <InsightCard title="Skills Recommendations" items={optimizationDetails.skillsRecommendations} />
          </div>
        </div>
      )}
    </section>
  );
}

function ScoreBlock({ label, value, accent = false }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5 text-center">
      <p className="text-sm text-slate-400">{label}</p>
      <p className={`mt-2 text-3xl font-black ${accent ? "text-emerald-300" : "text-slate-100"}`}>
        {value}
      </p>
    </div>
  );
}

function DocumentCard({ title, body, accent = false }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-slate-950/70 p-6">
      <h3 className={`text-xl font-bold ${accent ? "text-emerald-300" : "text-cyan-200"}`}>
        {title}
      </h3>
      <pre className="mt-5 max-h-[520px] overflow-auto whitespace-pre-wrap rounded-2xl bg-slate-950 p-5 text-sm leading-6 text-slate-300">
        {body}
      </pre>
    </article>
  );
}

function InsightCard({ title, items, tone = "default" }) {
  const color = tone === "warning" ? "text-amber-300" : "text-cyan-200";

  return (
    <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <h3 className={`font-bold ${color}`}>{title}</h3>
      {items?.length ? (
        <ul className="mt-4 space-y-3 text-sm text-slate-300">
          {items.map((item, index) => (
            <li key={`${title}-${index}`} className="flex gap-3">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cyan-300" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-slate-500">No details returned by the AI service.</p>
      )}
    </article>
  );
}

export default ResumeOptimizer;
