import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function ResumeHistory() {

    const [history, setHistory] = useState([]);
    const navigate = useNavigate();

    const loadHistory = useCallback(async () => {

        const user = JSON.parse(
            localStorage.getItem("user")
        );

        try {

            const response = await API.get(
                `/resume/history/${user.id}`
            );

            setHistory(response.data.history);

        } catch (error) {

            console.log(error);

        }

    }, []);

    useEffect(() => {
        const timerId = setTimeout(() => {
            void loadHistory();
        }, 0);

        return () => clearTimeout(timerId);
    }, [loadHistory]);

    async function deleteResume(id) {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this resume?"
        );

        if (!confirmDelete) return;

        try {

            await API.delete(`/resume/${id}`);

            void loadHistory();

        } catch (error) {

            console.log(error);

            alert("Unable to delete resume.");

        }

    }

    return (

        <div className="min-h-screen bg-slate-950 text-white p-10">

            <h1 className="text-4xl font-bold mb-10">
                Resume History
            </h1>

            {history.length === 0 ? (

                <p className="text-slate-400">
                    No resumes uploaded yet.
                </p>

            ) : (

                <div className="space-y-6">

                    {history.map((resume) => (

                        <div
                            key={resume.id}
                            className="bg-slate-900 rounded-2xl p-6 flex justify-between items-center"
                        >

                            <div>

                                <h2 className="text-2xl font-bold">
                                    Resume #{resume.id}
                                </h2>

                                <p className="text-green-400 mt-2">
                                    ATS Score: {resume.ats_score}
                                </p>

                                <p className="text-slate-400 mt-2">
                                    {resume.uploaded_at}
                                </p>

                            </div>

                            <div className="space-x-3">

                                <button
                                    onClick={() => navigate(`/resume/${resume.id}`)}
                                    className="bg-violet-600 hover:bg-violet-700 px-5 py-2 rounded-xl"
                                >
                                    View
                                </button>

                                <button
                                    onClick={() => deleteResume(resume.id)}
                                    className="bg-red-600 hover:bg-red-700 px-5 py-2 rounded-xl"
                                >
                                    Delete
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );

}

export default ResumeHistory;
