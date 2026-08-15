import { useState } from "react";
import API from "../services/api";
import { playSound } from "../services/soundManager";

function CoverLetter() {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [tone, setTone] = useState("Professional");
  const [length, setLength] = useState("Standard");
  const [experienceLevel, setExperienceLevel] = useState("Student / Early Career");
  const [coverLetter, setCoverLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [copied, setCopied] = useState(false);

  async function generateCoverLetter() {
    const resumeText = localStorage.getItem("resume_text");

    if (!resumeText) {
      setErrorMessage("Upload your resume before generating a cover letter.");
      return;
    }

    if (!company.trim() || !role.trim() || !jobDescription.trim()) {
      setErrorMessage("Company, job role and job description are required.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setCopied(false);
    playSound("click");

    try {
      const response = await API.post("/cover-letter", {
        resume_text: resumeText,
        company_name: company,
        job_role: role,
        job_description: `${jobDescription}\n\nPreferences: Tone ${tone}. Length ${length}. Experience level ${experienceLevel}.`,
      });

      setCoverLetter(response.data.cover_letter || "");
      playSound("success");
    } catch (error) {
      console.log(error);
      setErrorMessage(
        error.response?.data?.message ||
          "Unable to generate the cover letter. Please check the AI service and try again."
      );
      playSound("error");
    } finally {
      setLoading(false);
    }
  }

  async function copyCoverLetter() {
    if (!coverLetter) {
      return;
    }

    await navigator.clipboard.writeText(coverLetter);
    setCopied(true);
    playSound("success");
  }

  function downloadCoverLetter() {
    if (!coverLetter) {
      return;
    }

    const blob = new Blob([coverLetter], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${company || "AURA-X"}-cover-letter.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="aura-page min-h-screen bg-slate-950 px-5 py-8 text-white md:px-10">
      <section className="mx-auto max-w-7xl">
        <div className="aura-hero rounded-3xl border border-white/10 p-7 shadow-2xl shadow-slate-950/40 md:p-10">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-cyan-300">
            Career Writing
          </p>
          <h1 className="mt-3 text-4xl font-black md:text-5xl">AI Cover Letter Generator</h1>
          <p className="mt-3 max-w-2xl text-slate-300">
            Turn your uploaded resume and target role into a focused, professional cover letter.
          </p>
        </div>

        <div className="mt-10 grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-6 shadow-2xl shadow-slate-950/25 backdrop-blur-xl md:p-8">
            <h2 className="text-2xl font-black">Generator Details</h2>

            <div className="mt-6 grid gap-5">
              <TextInput label="Company" value={company} onChange={setCompany} placeholder="Company name" />
              <TextInput label="Job Role" value={role} onChange={setRole} placeholder="AI Engineer Intern" />

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-200">Job Description</span>
                <textarea
                  value={jobDescription}
                  onChange={(event) => setJobDescription(event.target.value)}
                  placeholder="Paste the job description"
                  className="min-h-48 w-full resize-y rounded-2xl border border-white/10 bg-slate-950/70 p-4 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/15"
                />
              </label>

              <div className="grid gap-4 md:grid-cols-3">
                <SelectField label="Tone" value={tone} onChange={setTone} options={["Professional", "Confident", "Warm"]} />
                <SelectField label="Length" value={length} onChange={setLength} options={["Concise", "Standard", "Detailed"]} />
                <SelectField label="Experience" value={experienceLevel} onChange={setExperienceLevel} options={["Student / Early Career", "Internship", "Entry Level"]} />
              </div>
            </div>

            {errorMessage && (
              <div className="mt-5 rounded-2xl border border-rose-400/25 bg-rose-500/10 p-4 text-sm text-rose-100" role="alert">
                {errorMessage}
              </div>
            )}

            <button
              type="button"
              onClick={generateCoverLetter}
              disabled={loading}
              className="mt-6 inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 px-7 font-bold text-white shadow-xl shadow-cyan-950/30 transition hover:-translate-y-0.5 hover:shadow-cyan-500/20 active:scale-[0.98] disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-700"
            >
              {loading && <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
              {loading ? "Generating..." : "Generate Cover Letter"}
            </button>
          </section>

          <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-6 shadow-2xl shadow-slate-950/25 backdrop-blur-xl md:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">
                  Document Preview
                </p>
                <h2 className="mt-2 text-2xl font-black">Cover Letter</h2>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={copyCoverLetter}
                  disabled={!coverLetter}
                  className="rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2 text-sm font-bold text-slate-200 transition hover:border-cyan-300/35 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {copied ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={downloadCoverLetter}
                  disabled={!coverLetter}
                  className="rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2 text-sm font-bold text-slate-200 transition hover:border-cyan-300/35 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Download
                </button>
              </div>
            </div>

            {loading ? (
              <div className="mt-8 rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.06] p-6">
                <p className="font-semibold text-cyan-100">Generating a tailored document...</p>
                <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" />
                </div>
              </div>
            ) : coverLetter ? (
              <article className="mt-8 rounded-3xl border border-white/10 bg-slate-100 p-7 text-slate-950 shadow-2xl">
                <pre className="whitespace-pre-wrap font-sans text-sm leading-7">{coverLetter}</pre>
              </article>
            ) : (
              <div className="mt-8 flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-slate-950/50 text-center">
                <div className="text-4xl">✉️</div>
                <p className="mt-4 text-xl font-bold">Your generated letter will appear here</p>
                <p className="mt-2 max-w-md text-sm text-slate-400">
                  Fill the form and generate when you are ready.
                </p>
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}

function TextInput({ label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-200">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-13 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/15"
      />
    </label>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-200">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-13 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 text-white outline-none transition focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/15"
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

export default CoverLetter;
