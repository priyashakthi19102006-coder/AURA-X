import { useState } from "react";

function MockInterview() {

    const [started, setStarted] = useState(false);

    return (

        <div className="min-h-screen bg-slate-950 text-white p-10">

            <h1 className="text-5xl font-bold">
                AI Mock Interview
            </h1>

            <p className="text-slate-400 mt-3">
                Practice interviews with AURA X.
            </p>

            {!started && (

                <div className="mt-16 bg-slate-900 rounded-3xl p-12 text-center">

                    <div className="text-7xl">
                        🎤
                    </div>

                    <h2 className="text-3xl font-bold mt-6">
                        Ready?
                    </h2>

                    <p className="text-slate-400 mt-4">
                        AURA X will interview you like a real interviewer.
                    </p>

                    <button
                        onClick={() => setStarted(true)}
                        className="mt-8 bg-violet-600 hover:bg-violet-700 px-8 py-4 rounded-xl"
                    >
                        Start Interview
                    </button>

                </div>

            )}

            {started && (

                <div className="mt-12 bg-slate-900 rounded-3xl p-8">

                    <h2 className="text-2xl font-bold">
                        Question 1
                    </h2>

                    <p className="mt-5 text-lg">
                        Tell me about yourself.
                    </p>

                </div>

            )}

        </div>

    );

}

export default MockInterview;