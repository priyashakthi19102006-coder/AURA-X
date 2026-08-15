import { useState } from "react";
import { useNavigate } from "react-router-dom";

import UploadCard from "../components/resume/UploadCard";
import ResumeAnalysis from "../components/resume/ResumeAnalysis";
import ResumeOptimizer from "../components/resume/ResumeOptimizer";

function ResumeBuilder() {

    const [analysis, setAnalysis] = useState("");
    const [resumeText, setResumeText] = useState("");

    const navigate = useNavigate();

    return (

        <main className="aura-page min-h-screen bg-slate-950 px-5 py-8 text-white md:px-10">

            <section className="mx-auto max-w-7xl">
                <div className="aura-hero rounded-3xl border border-white/10 p-7 shadow-2xl shadow-slate-950/40 md:p-10">
                    <p className="text-sm font-bold uppercase tracking-[0.22em] text-cyan-300">
                        Career Intelligence
                    </p>
                    <h1 className="mt-3 text-4xl font-black md:text-5xl">
                        AI Resume Builder
                    </h1>

                    <p className="mt-3 max-w-2xl text-slate-300">
                        Upload your resume, review ATS insights, and generate practical improvements with AURA X.
                    </p>
                </div>

                <div className="mt-10">
                    <UploadCard
                        setAnalysis={setAnalysis}
                        setResumeText={setResumeText}
                    />
                </div>

                <div className="mt-6 flex flex-col justify-center gap-4 sm:flex-row">

                    <button
                        type="button"
                        onClick={() => navigate("/resume-history")}
                        className="rounded-2xl border border-white/10 bg-white/[0.06] px-6 py-3 font-bold text-cyan-100 transition hover:-translate-y-0.5 hover:border-cyan-300/35 hover:bg-white/[0.1] active:scale-[0.98]"
                    >
                        View Resume History
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/job-match")}
                        className="rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3 font-bold text-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/20 active:scale-[0.98]"
                    >
                        Job Match Analyzer
                    </button>

                </div>

                <ResumeAnalysis analysis={analysis} />

                {resumeText && (

                    <ResumeOptimizer
                        resumeText={resumeText}
                    />

                )}
            </section>

        </main>

    );

}

export default ResumeBuilder;
