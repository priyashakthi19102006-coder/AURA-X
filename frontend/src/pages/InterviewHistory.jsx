import { useCallback, useEffect, useState } from "react";
import API from "../services/api";

function InterviewHistory() {

    const [history, setHistory] = useState([]);

    const loadHistory = useCallback(async () => {

        const user = JSON.parse(
            localStorage.getItem("user")
        );

        const response = await API.get(
            `/interview/history/${user.id}`
        );

        setHistory(response.data.history);

    }, []);

    useEffect(() => {

        const timerId = setTimeout(() => {
            void loadHistory();
        }, 0);

        return () => clearTimeout(timerId);

    }, [loadHistory]);

    return (

        <div className="min-h-screen bg-slate-950 text-white p-10">

            <h1 className="text-5xl font-bold">

                Interview History

            </h1>

            <div className="grid gap-6 mt-10">

                {

                    history.map((item) => (

                        <div
                            key={item.id}
                            className="bg-slate-900 rounded-3xl p-8"
                        >

                            <h2 className="text-2xl font-bold">

                                {item.company}

                            </h2>

                            <p className="mt-2">

                                {item.interview_type}

                            </p>

                            <p>

                                {item.difficulty}

                            </p>

                            <p className="text-green-400 mt-4">

                                ⭐ {item.score}/10

                            </p>

                            <p className="text-slate-400 mt-2">

                                {item.created_at}

                            </p>

                        </div>

                    ))

                }

            </div>

        </div>

    );

}

export default InterviewHistory;