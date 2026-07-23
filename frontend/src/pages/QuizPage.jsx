import { useState } from "react";
import API from "../services/api";
import QuizHistory from "../components/learning/QuizHistory";
import QuizPlayer from "../components/learning/QuizPlayer";
import QuizResult from "../components/learning/QuizResult";

export default function QuizPage() {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [historyKey, setHistoryKey] = useState(0);
  const user = JSON.parse(localStorage.getItem("user") || "null");

  async function generateQuiz(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await API.post("/quiz/generate", {
        topic,
        difficulty,
        user_id: user?.id,
      });

      setQuiz(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to generate quiz.");
    } finally {
      setLoading(false);
    }
  }

  async function handleScore(scoreData) {
    setResult(scoreData);

    if (!user?.id || !quiz?.quiz_id) return;

    try {
      await API.post("/quiz/save", {
        user_id: user.id,
        quiz_id: quiz.quiz_id,
        score: scoreData.score,
        total: scoreData.total,
      });
      setHistoryKey((value) => value + 1);
    } catch {
      setError("Quiz was scored, but the attempt could not be saved.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-10">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="bg-slate-900 rounded-2xl p-8">
          <h1 className="text-3xl font-bold">AI Quiz</h1>

          <form onSubmit={generateQuiz} className="space-y-4 mt-6">
            <input
              className="w-full p-3 rounded-xl bg-slate-800"
              placeholder="Enter a topic..."
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              required
            />

            <select
              className="w-full p-3 rounded-xl bg-slate-800"
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value)}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>

            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 px-6 py-3 rounded-xl disabled:bg-slate-700"
            >
              {loading ? "Generating Quiz..." : "Generate Quiz"}
            </button>
          </form>
        </div>

        {error && <p className="text-red-400">{error}</p>}
        {quiz && !result && <QuizPlayer quiz={quiz} onScore={handleScore} />}
        {result && <QuizResult result={result} />}
        <QuizHistory userId={user?.id} refreshKey={historyKey} />
      </div>
    </div>
  );
}
