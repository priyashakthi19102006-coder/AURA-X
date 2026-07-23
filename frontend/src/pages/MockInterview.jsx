import { useCallback, useEffect, useState } from "react";
import API from "../services/api";

function MockInterview() {

    const [started, setStarted] = useState(false);
    const [questions, setQuestions] = useState([]);
    const [currentQuestion, setCurrentQuestion] = useState(0);

    const [answer, setAnswer] = useState("");
    const [evaluation, setEvaluation] = useState(null);
    const [allEvaluations, setAllEvaluations] = useState([]);

    const [loading, setLoading] = useState(false);
    const [interviewType, setInterviewType] = useState("Resume Based");
    const [company, setCompany] = useState("General");
    const [difficulty, setDifficulty] = useState("Easy");
    const [questionCount, setQuestionCount] = useState(5);
    const [timeLeft, setTimeLeft] = useState(120);
    const [interviewFinished, setInterviewFinished] = useState(false);
    const [interviewReport, setInterviewReport] = useState(null);

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    const recognition = SpeechRecognition
        ? new SpeechRecognition()
        : null;

    if (recognition) {

        recognition.continuous = false;

        recognition.lang = "en-US";

        recognition.interimResults = false;

    }

    const averageScore =
        allEvaluations.length > 0
            ? (
                allEvaluations.reduce(
                    (sum, item) => sum + item.score,
                    0
                ) / allEvaluations.length
            ).toFixed(1)
            : 0;

    const submitAnswer = useCallback(async () => {

        if (!answer.trim()) {
            alert("Please type your answer.");
            return;
        }

        try {

            const response = await API.post(
                "/interview/evaluate",
                {
                    question: questions[currentQuestion],
                    answer: answer
                }
            );

            const result = response.data.evaluation;

            setEvaluation(result);

            setAllEvaluations(prev => [...prev, result]);

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Evaluation failed."
            );

        }

    }, [answer, currentQuestion, questions]);

    useEffect(() => {

        if (!started || evaluation || interviewFinished) {
            return;
        }

        if (timeLeft <= 0) {

            alert("⏰ Time is up!");

            const finishTimer = setTimeout(() => {
                setInterviewFinished(true);
                void submitAnswer();
            }, 0);

            return () => clearTimeout(finishTimer);
        }

        const timer = setTimeout(() => {

            setTimeLeft((previousTime) => previousTime - 1);

        }, 1000);

        return () => clearTimeout(timer);

    }, [
        interviewFinished,
        evaluation,
        started,
        submitAnswer,
        timeLeft
    ]);

    useEffect(() => {

        if (

            started &&
            questions.length > 0 &&
            currentQuestion < questions.length

        ) {

            speakQuestion(
                questions[currentQuestion]
            );

        }

    }, [

        started,
        currentQuestion,
        questions

    ]);

    async function startInterview() {

        setLoading(true);

        try {

            const user = JSON.parse(
                localStorage.getItem("user")
            );

            const response = await API.post(
                "/interview/questions",
                {
                    user_id: user.id,
                    interview_type: interviewType,
                    company: company,
                    difficulty: difficulty,
                    question_count: questionCount
                }
            );

            setQuestions(response.data.questions);
            setStarted(true);

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Unable to start interview."
            );

        } finally {

            setLoading(false);

        }

    }

    function startVoiceInput() {

        if (!recognition) {

            alert("Speech Recognition is not supported.");

            return;

        }

        recognition.start();

        recognition.onresult = (event) => {

            const transcript =
                event.results[0][0].transcript;

            setAnswer(transcript);

        };

    }

    function speakQuestion(text) {

        if (!window.speechSynthesis) {

            alert("Text-to-Speech is not supported.");

            return;

        }

        window.speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(text);

        speech.lang = "en-US";

        speech.rate = 0.9;

        speech.pitch = 1;

        window.speechSynthesis.speak(speech);

    }

    function downloadInterviewReport() {

        const user = JSON.parse(
            localStorage.getItem("user")
        );

        window.open(
            `${API.defaults.baseURL}/interview/download/${user.id}`,
            "_blank"
        );

    }

    async function saveInterview(reportData = null) {

        try {

            const user = JSON.parse(
                localStorage.getItem("user")
            );

            await API.post(
                "/interview/save",
                {
                    user_id: user.id,
                    company,
                    interview_type: interviewType,
                    difficulty,
                    score: averageScore,

                    report: reportData || {

                        evaluations: allEvaluations

                    }

                }
            );

        }

        catch (error) {

            console.log(error);

        }

    }

    async function generateInterviewReport() {

        try {

            const response = await API.post(
                "/interview/report",
                {
                    evaluations: allEvaluations,
                    average_score: averageScore,
                    company,
                    interview_type: interviewType,
                    difficulty
                }
            );

            return response.data.report;

        }

        catch (error) {

            console.log(error);

            return null;

        }

    }

    async function nextQuestion() {

        window.speechSynthesis.cancel();

        setTimeLeft(120);
        setAnswer("");
        setEvaluation(null);

        if (currentQuestion < questions.length - 1) {

            setCurrentQuestion(currentQuestion + 1);

        } else {

            window.speechSynthesis.cancel();

            const report = await generateInterviewReport();

            if (report) {
                setInterviewReport(report);
            }

            await saveInterview(report);

            setInterviewFinished(true);

        }

    }

    return (

        <div className="min-h-screen bg-slate-950 text-white p-10">

            <h1 className="text-5xl font-bold">
                AI Mock Interview
            </h1>

            <p className="text-slate-400 mt-3">
                Practice interviews with AURA X.
            </p>

            {!started ? (

                <div className="mt-12 bg-slate-900 rounded-3xl p-10">

                    <div className="text-center">

                        <div className="text-6xl">🎤</div>

                        <h2 className="text-4xl font-bold mt-5">
                            Interview Setup
                        </h2>

                        <p className="text-slate-400 mt-3">
                            Configure your interview before starting.
                        </p>

                    </div>

                    {/* Interview Type */}

                    <div className="mt-10">

                        <label className="font-semibold">
                            Interview Type
                        </label>

                        <select
                            value={interviewType}
                            onChange={(e) =>
                                setInterviewType(e.target.value)
                            }
                            className="w-full mt-3 bg-slate-800 rounded-xl p-4"
                        >

                            <option>Resume Based</option>
                            <option>Technical</option>
                            <option>HR</option>

                        </select>

                    </div>

                    {/* Company */}

                    <div className="mt-6">

                        <label className="font-semibold">
                            Company
                        </label>

                        <select
                            value={company}
                            onChange={(e) =>
                                setCompany(e.target.value)
                            }
                            className="w-full mt-3 bg-slate-800 rounded-xl p-4"
                        >

                            <option>General</option>
                            <option>Google</option>
                            <option>Microsoft</option>
                            <option>Amazon</option>
                            <option>OpenAI</option>
                            <option>TCS</option>
                            <option>Infosys</option>
                            <option>Zoho</option>

                        </select>

                    </div>

                    {/* Difficulty */}

                    <div className="mt-6">

                        <label className="font-semibold">
                            Difficulty
                        </label>

                        <select
                            value={difficulty}
                            onChange={(e) =>
                                setDifficulty(e.target.value)
                            }
                            className="w-full mt-3 bg-slate-800 rounded-xl p-4"
                        >

                            <option>Easy</option>
                            <option>Medium</option>
                            <option>Hard</option>

                        </select>

                    </div>

                    {/* Questions */}

                    <div className="mt-6">

                        <label className="font-semibold">
                            Number of Questions
                        </label>

                        <select
                            value={questionCount}
                            onChange={(e) =>
                                setQuestionCount(Number(e.target.value))
                            }
                            className="w-full mt-3 bg-slate-800 rounded-xl p-4"
                        >

                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={15}>15</option>

                        </select>

                    </div>

                    {/* Resume Status */}

                    <div className="mt-8 bg-slate-800 rounded-xl p-5">

                        <h3 className="font-bold">
                            Resume Status
                        </h3>

                        <p className="text-green-400 mt-2">
                            ✔ Resume Uploaded
                        </p>

                    </div>

                    <button
                        onClick={startInterview}
                        disabled={loading}
                        className="mt-8 w-full bg-violet-600 hover:bg-violet-700 py-4 rounded-xl text-lg font-bold"
                    >
                        {loading ? "Generating Questions..." : "🚀 Start Interview"}
                    </button>

                </div>

            ) : !interviewFinished ? (

                <div className="mt-10 bg-slate-900 rounded-3xl p-8">

                    <div className="flex justify-end mb-4">

                        <div className="bg-red-600 px-5 py-2 rounded-xl font-bold">

                            ⏱ {Math.floor(timeLeft / 60)}:
                            {(timeLeft % 60).toString().padStart(2, "0")}

                        </div>

                    </div>

                    <div className="mt-8">

                        <div className="flex justify-between mb-2">

                            <span>
                                Progress
                            </span>

                            <span>

                                {currentQuestion + 1} / {questions.length}

                            </span>

                        </div>

                        <div className="w-full bg-slate-700 rounded-full h-3">

                            <div

                                className="bg-violet-500 h-3 rounded-full transition-all"

                                style={{

                                    width: `${((currentQuestion + 1) / questions.length) * 100}%`

                                }}

                            />

                        </div>

                    </div>

                    <h2 className="text-2xl font-bold">
                        Question {currentQuestion + 1} / {questions.length}
                    </h2>

                    <p className="mt-5 text-lg">
                        {questions[currentQuestion]}
                    </p>

                    <button

                        onClick={() =>

                            speakQuestion(
                                questions[currentQuestion]
                            )

                        }

                        className="mt-4 bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-xl"

                    >

                        🔊 Hear Question Again

                    </button>

                    <textarea
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        placeholder="Type your answer..."
                        className="w-full mt-8 h-40 bg-slate-800 rounded-xl p-4 outline-none"
                    />

                    {!evaluation && (

                        <div className="flex items-center mt-6">

                            <button
                                onClick={submitAnswer}
                                className="bg-green-600 hover:bg-green-700 px-8 py-3 rounded-xl"
                            >
                                Submit Answer
                            </button>

                            <button
                                onClick={startVoiceInput}
                                className="ml-4 bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-xl"
                            >
                                🎤 Speak
                            </button>

                        </div>

                    )}

                    {evaluation && (

                        <div className="mt-8 bg-slate-800 rounded-2xl p-6">

                            <h2 className="text-3xl font-bold text-green-400">
                                ⭐ Score: {evaluation.score}/10
                            </h2>

                            <div className="mt-6">

                                <h3 className="font-bold text-green-400">
                                    Strengths
                                </h3>

                                <ul className="list-disc ml-6 mt-2">
                                    {evaluation.strengths.map((item, index) => (
                                        <li key={index}>{item}</li>
                                    ))}
                                </ul>

                            </div>

                            <div className="mt-6">

                                <h3 className="font-bold text-yellow-400">
                                    Weaknesses
                                </h3>

                                <ul className="list-disc ml-6 mt-2">
                                    {evaluation.weaknesses.map((item, index) => (
                                        <li key={index}>{item}</li>
                                    ))}
                                </ul>

                            </div>

                            <div className="mt-6">

                                <h3 className="font-bold text-blue-400">
                                    Suggestions
                                </h3>

                                <ul className="list-disc ml-6 mt-2">
                                    {evaluation.suggestions.map((item, index) => (
                                        <li key={index}>{item}</li>
                                    ))}
                                </ul>

                            </div>

                            <button
                                onClick={nextQuestion}
                                className="mt-8 bg-violet-600 hover:bg-violet-700 px-8 py-3 rounded-xl"
                            >
                                Next Question →
                            </button>

                        </div>

                    )}

                </div>

            ) : (

                <div className="mt-10 bg-slate-900 rounded-3xl p-10">

                    <h2 className="text-5xl font-bold text-center text-green-400">
                        🎉 Interview Report
                    </h2>

                    <div className="text-center mt-10">

                        <p className="text-slate-400">
                            Overall Score
                        </p>

                        <h1 className="text-7xl font-bold text-violet-400 mt-4">
                            {averageScore}/10
                        </h1>

                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">

                        <div className="bg-slate-800 rounded-xl p-6">

                            <h3 className="text-green-400 font-bold mb-4">
                                Communication
                            </h3>

                            <p className="text-4xl font-bold">
                                {interviewReport?.communication ?? averageScore}
                            </p>

                        </div>

                        <div className="bg-slate-800 rounded-xl p-6">

                            <h3 className="text-blue-400 font-bold mb-4">
                                Technical
                            </h3>

                            <p className="text-4xl font-bold">
                                {interviewReport?.technical ?? averageScore}
                            </p>

                        </div>

                        <div className="bg-slate-800 rounded-xl p-6">

                            <h3 className="text-violet-400 font-bold mb-4">
                                Confidence
                            </h3>

                            <p className="text-4xl font-bold">
                                {interviewReport?.confidence ?? averageScore}
                            </p>

                        </div>

                        <div className="bg-slate-800 rounded-xl p-6">

                            <h3 className="text-yellow-400 font-bold mb-4">
                                Problem Solving
                            </h3>

                            <p className="text-4xl font-bold">
                                {interviewReport?.problem_solving ?? averageScore}
                            </p>

                        </div>

                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">

                        <div className="bg-slate-800 rounded-xl p-6">

                            <h3 className="text-green-400 font-bold mb-4">
                                Strengths
                            </h3>

                            <ul className="space-y-2">

                                {
                                    (interviewReport?.strengths || []).map((item, index) => (

                                        <li key={index}>✔ {item}</li>

                                    ))
                                }

                            </ul>

                        </div>

                        <div className="bg-slate-800 rounded-xl p-6">

                            <h3 className="text-yellow-400 font-bold mb-4">
                                Weaknesses
                            </h3>

                            <ul className="space-y-2">

                                {
                                    (interviewReport?.weaknesses || []).map((item, index) => (

                                        <li key={index}>✔ {item}</li>

                                    ))
                                }

                            </ul>

                        </div>

                    </div>

                    <div className="mt-10 bg-slate-800 rounded-xl p-6">

                        <h3 className="text-blue-400 font-bold mb-4">
                            Recommendation
                        </h3>

                        <p className="text-slate-200 leading-8">
                            {interviewReport?.recommendation || "No recommendation available yet."}
                        </p>

                    </div>

                    <div className="text-center mt-8">

                        <button

                            onClick={downloadInterviewReport}

                            className="bg-emerald-600 hover:bg-emerald-700 px-8 py-4 rounded-xl"

                        >

                            📄 Download Interview Report

                        </button>

                    </div>

                    <div className="text-center mt-6">

                        <p className="text-slate-400 text-xl">

                            {
                                averageScore >= 9
                                    ? "🌟 Excellent! You're interview ready."
                                    : averageScore >= 7
                                        ? "👍 Good performance. Practice a little more."
                                        : averageScore >= 5
                                            ? "📚 Keep practicing."
                                            : "💪 You need more preparation."
                            }

                        </p>

                    </div>

                    <div className="text-center mt-10">

                        <button

                            onClick={() => window.location.reload()}

                            className="bg-violet-600 hover:bg-violet-700 px-8 py-4 rounded-xl"

                        >

                            Start New Interview

                        </button>

                    </div>

                </div>

            )}

        </div>

    );

}

export default MockInterview;