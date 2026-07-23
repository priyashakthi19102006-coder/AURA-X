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

        <div className="min-h-screen bg-slate-950 text-white p-10">

            <h1 className="text-5xl font-bold mb-3">
                AI Resume Builder
            </h1>

            <p className="text-slate-400 mb-10">
                Upload your resume and let AURA X analyze it.
            </p>

            <UploadCard
                setAnalysis={setAnalysis}
                setResumeText={setResumeText}
            />

            <div className="flex justify-center mt-6">

                <button
                    onClick={() => navigate("/resume-history")}
                    className="bg-violet-600 hover:bg-violet-700 px-6 py-3 rounded-xl"
                >
                    📄 View Resume History
                </button>

                <button
                    onClick={() => navigate("/job-match")}
                    className="ml-4 bg-emerald-600 hover:bg-emerald-700 px-6 py-3 rounded-xl"
                >
                    🎯 Job Match Analyzer
                </button>

            </div>

            <ResumeAnalysis analysis={analysis} />

            {resumeText && (

                <ResumeOptimizer
                    resumeText={resumeText}
                />

            )}

        </div>

    );

}

export default ResumeBuilder;