function ResumeAnalysis({ analysis }) {

    if (!analysis) return null;

    let data;

    try {

        data =
            typeof analysis === "string"
                ? JSON.parse(analysis)
                : analysis;

    } catch {

        return (

            <div className="mt-10 bg-slate-900 rounded-3xl p-8">

                <pre className="whitespace-pre-wrap">
                    {analysis}
                </pre>

            </div>

        );

    }

    return (

        <div className="mt-12 space-y-8">

            {/* ATS Score */}

            <div className="bg-gradient-to-r from-violet-700 to-indigo-700 rounded-3xl p-10 shadow-xl">

                <h2 className="text-3xl font-bold text-center">
                    ⭐ ATS Score
                </h2>

                <div className="flex justify-center mt-8">

                    <div className="w-56 h-56 rounded-full border-[14px] border-emerald-400 flex items-center justify-center">

                        <div className="text-center">

                            <p className="text-7xl font-bold">
                                {data.ats_score}
                            </p>

                            <p className="text-xl mt-2">
                                /100
                            </p>

                        </div>

                    </div>

                </div>

                <p className="text-center mt-8 text-lg">

                    {
                        data.ats_score >= 90
                            ? "Excellent Resume 🚀"
                            : data.ats_score >= 75
                                ? "Good Resume 👍"
                                : data.ats_score >= 60
                                    ? "Needs Improvement ⚡"
                                    : "Major Improvements Needed"

                    }

                </p>

            </div>

            {/* Cards */}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                <Section
                    title="✅ Strengths"
                    items={data.strengths}
                    color="text-emerald-400"
                />

                <Section
                    title="⚠ Weaknesses"
                    items={data.weaknesses}
                    color="text-yellow-400"
                />

                <Section
                    title="📚 Missing Skills"
                    items={data.missing_skills}
                    color="text-red-400"
                />

                <Section
                    title="💡 Suggestions"
                    items={data.suggestions}
                    color="text-sky-400"
                />

            </div>

        </div>

    );

}

function Section({

    title,
    items,
    color

}) {

    return (

        <div className="bg-slate-900 rounded-3xl p-8 shadow-lg hover:shadow-violet-700/20 transition">

            <h2 className={`text-2xl font-bold mb-6 ${color}`}>
                {title}
            </h2>

            {

                items && items.length > 0 ? (

                    <ul className="space-y-4">

                        {

                            items.map((item, index) => (

                                <li
                                    key={index}
                                    className="flex gap-3"
                                >

                                    <span className="text-violet-400">
                                        ✔
                                    </span>

                                    <span>
                                        {item}
                                    </span>

                                </li>

                            ))

                        }

                    </ul>

                ) : (

                    <p className="text-slate-400">
                        None
                    </p>

                )

            }

        </div>

    );

}

export default ResumeAnalysis;