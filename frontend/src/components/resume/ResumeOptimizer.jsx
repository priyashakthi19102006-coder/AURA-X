import { useState } from "react";
import API from "../../services/api";

function ResumeOptimizer({ resumeText }) {

    const [optimizedResume, setOptimizedResume] = useState("");
    const [optimizedAnalysis, setOptimizedAnalysis] = useState(null);
    const [improvements, setImprovements] = useState([]);
    const [loading, setLoading] = useState(false);

    async function improveResume() {

        setLoading(true);

        try {

            const response = await API.post(
                "/resume/optimize",
                {
                    resume_text: resumeText
                }
            );

            setOptimizedResume(
                response.data.optimized_resume
            );

            setImprovements(
                response.data.improvements
            );

            setOptimizedAnalysis(
                response.data.optimized_analysis
            );

        } catch (error) {

            console.log(error);

            alert("Unable to optimize resume.");

        } finally {

            setLoading(false);

        }

    }

    return (

        <div className="mt-12">

            <div className="flex justify-center">

                <button
                    onClick={improveResume}
                    disabled={loading}
                    className="bg-emerald-600 hover:bg-emerald-700 px-8 py-4 rounded-xl text-lg font-semibold"
                >
                    {
                        loading
                            ? "Optimizing..."
                            : "✨ Improve Resume"
                    }
                </button>

            </div>

            {optimizedResume && (

                <>

                    {/* Comparison */}

                    {optimizedAnalysis && (

                        <div className="bg-slate-900 rounded-3xl p-8 mb-8">

                            <h2 className="text-3xl font-bold text-center text-violet-400">
                                📈 ATS Improvement
                            </h2>

                            <div className="grid grid-cols-3 text-center mt-8">

                                <div>

                                    <p className="text-slate-400">
                                        Original
                                    </p>

                                    <p className="text-5xl font-bold">
                                        75
                                    </p>

                                </div>

                                <div className="text-5xl">
                                    ➡️
                                </div>

                                <div>

                                    <p className="text-slate-400">
                                        Optimized
                                    </p>

                                    <p className="text-5xl font-bold text-green-400">
                                        {optimizedAnalysis.ats_score}
                                    </p>

                                </div>

                            </div>

                        </div>

                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">

                        {/* Original */}

                        <div className="bg-slate-900 rounded-3xl p-8">

                            <h2 className="text-2xl font-bold text-violet-400 mb-5">
                                📄 Original Resume
                            </h2>

                            <pre className="whitespace-pre-wrap text-sm">
                                {resumeText}
                            </pre>

                        </div>

                        {/* Optimized */}

                        <div className="bg-slate-900 rounded-3xl p-8">

                            <h2 className="text-2xl font-bold text-emerald-400 mb-5">
                                ✨ AI Optimized Resume
                            </h2>

                            <pre className="whitespace-pre-wrap text-sm">
                                {optimizedResume}
                            </pre>

                        </div>

                    </div>

                    {/* Improvements */}

                    <div className="bg-slate-900 rounded-3xl p-8 mt-10">

                        <h2 className="text-2xl font-bold text-yellow-400 mb-6">
                            🚀 AI Improvements
                        </h2>

                        <ul className="space-y-4">

                            {

                                improvements.map((item, index) => (

                                    <li
                                        key={index}
                                        className="flex gap-3"
                                    >

                                        <span className="text-emerald-400">
                                            ✔
                                        </span>

                                        <span>
                                            {item}
                                        </span>

                                    </li>

                                ))

                            }

                        </ul>

                    </div>

                </>

            )}

        </div>

    );

}

export default ResumeOptimizer;
