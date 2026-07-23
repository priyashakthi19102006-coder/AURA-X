import { useState } from "react";
import API from "../services/api";

function JobMatch() {

    const [jobDescription, setJobDescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    async function analyzeJob() {

        const resumeText = localStorage.getItem("resume_text");

        if (!resumeText) {
            alert("Please upload your resume first.");
            return;
        }

        if (!jobDescription.trim()) {
            alert("Please paste a job description.");
            return;
        }

        setLoading(true);

        try {

            const response = await API.post(
                "/job/match",
                {
                    resume_text: resumeText,
                    job_description: jobDescription
                }
            );

            setResult(response.data.result);

        } catch (error) {

            console.log(error);

            alert("Unable to analyze job.");

        } finally {

            setLoading(false);

        }

    }

    return (

        <div className="min-h-screen bg-slate-950 text-white p-10">

            <h1 className="text-5xl font-bold">
                🎯 AI Job Match Analyzer
            </h1>

            <p className="text-slate-400 mt-3">
                Compare your resume with any job description.
            </p>

            <textarea
                className="w-full h-60 mt-10 bg-slate-900 rounded-3xl p-6 outline-none"
                placeholder="Paste Job Description Here..."
                value={jobDescription}
                onChange={(e) =>
                    setJobDescription(e.target.value)
                }
            />

            <button
                onClick={analyzeJob}
                className="mt-8 bg-violet-600 hover:bg-violet-700 px-8 py-4 rounded-xl"
            >
                {
                    loading
                        ? "Analyzing..."
                        : "🎯 Analyze Match"
                }
            </button>

            {result && (

                <div className="mt-12 space-y-8">

                    <div className="bg-slate-900 rounded-3xl p-8 text-center">

                        <h2 className="text-3xl font-bold text-violet-400">
                            Match Score
                        </h2>

                        <p className="text-7xl text-green-400 font-bold mt-6">
                            {result.match_score}%
                        </p>

                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                        <Card
                            title="✅ Matched Skills"
                            items={result.matched_skills}
                            color="text-green-400"
                        />

                        <Card
                            title="❌ Missing Skills"
                            items={result.missing_skills}
                            color="text-red-400"
                        />

                    </div>

                    <Card
                        title="💡 Suggestions"
                        items={result.suggestions}
                        color="text-blue-400"
                    />

                </div>

            )}

        </div>

    );

}

function Card({

    title,
    items,
    color

}) {

    return (

        <div className="bg-slate-900 rounded-3xl p-8">

            <h2 className={`text-2xl font-bold mb-6 ${color}`}>
                {title}
            </h2>

            <ul className="space-y-3">

                {items.map((item, index) => (

                    <li key={index}>
                        ✔ {item}
                    </li>

                ))}

            </ul>

        </div>

    );

}

export default JobMatch;