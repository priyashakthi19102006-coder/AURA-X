import { useState } from "react";
import API from "../../services/API";

export default function TutorCard() {

    const [topic, setTopic] = useState("");
    const [level, setLevel] = useState("Beginner");

    setLesson(res.data.lesson);

    const [loading, setLoading] = useState(false);

    async function generateLesson() {

        if (!topic) return;

        setLoading(true);

        try {

            const res = await API.post(
                "/learning/teach",
                {
                    topic,
                    level
                }
            );

            setLesson(res.data.lesson);

        } catch {

            alert("Unable to generate lesson.");

        }

        setLoading(false);
    }

    return (

        <div className="space-y-6">

            <input
                className="w-full p-3 rounded-xl bg-slate-800"
                placeholder="Enter topic..."
                value={topic}
                onChange={(e)=>setTopic(e.target.value)}
            />

            <select
                className="w-full p-3 rounded-xl bg-slate-800"
                value={level}
                onChange={(e)=>setLevel(e.target.value)}
            >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
            </select>

            <button
                onClick={generateLesson}
                className="bg-blue-600 px-6 py-3 rounded-xl"
            >
                Generate Lesson
            </button>

            {loading && <p>Generating lesson...</p>}

            {lesson && (

                <div className="space-y-6">

                    <div className="bg-slate-900 rounded-2xl p-6">
                        <h2 className="text-3xl font-bold">
                            {lesson.title}
                        </h2>
                    </div>

                    <div className="bg-slate-900 rounded-2xl p-6">
                        <h3 className="text-xl font-semibold">
                            📘 Explanation
                        </h3>

                        <p className="mt-4 whitespace-pre-wrap">
                            {lesson.explanation}
                        </p>
                    </div>

                    <div className="bg-slate-900 rounded-2xl p-6">
                        <h3 className="text-xl font-semibold">
                            🌍 Real-Life Example
                        </h3>

                        <p className="mt-4 whitespace-pre-wrap">
                            {lesson.real_life_example}
                        </p>
                    </div>

                    <div className="bg-slate-900 rounded-2xl p-6">

                        <h3 className="text-xl font-semibold">
                            💻 Code Example
                        </h3>

                        <pre className="mt-4 bg-slate-950 rounded-xl p-4 overflow-auto">
                            <code>
                                {lesson.code_example}
                            </code>
                        </pre>

                    </div>

                    <div className="bg-slate-900 rounded-2xl p-6">

                        <h3 className="text-xl font-semibold">
                            📝 Key Points
                        </h3>

                        <ul className="mt-4 list-disc pl-6">

                            {lesson.key_points.map((point,index)=>(

                                <li key={index}>
                                    {point}
                                </li>

                            ))}

                        </ul>

                    </div>

                    <div className="bg-slate-900 rounded-2xl p-6">

                        <h3 className="text-xl font-semibold">
                            🎯 Practice Question
                        </h3>

                        <p className="mt-4">
                            {lesson.practice_question}
                        </p>

                    </div>

                    <div className="bg-blue-900 rounded-2xl p-6">

                        <h3 className="text-xl font-semibold">
                            🚀 Suggested Next Topic
                        </h3>

                        <p className="mt-4">
                            {lesson.next_topic}
                        </p>

                    </div>

                </div>

            )}

        </div>

    );
}