import { useEffect, useState } from "react";
import API from "../../services/api";

export default function QuizHistory({ userId, refreshKey }) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    async function loadHistory() {
      if (!userId) return;

      try {
        const response = await API.get(`/quiz/history/${userId}`);
        setHistory(response.data.history || []);
      } catch {
        setHistory([]);
      }
    }

    loadHistory();
  }, [userId, refreshKey]);

  if (!userId) return null;

  return (
    <div className="bg-slate-900 rounded-2xl p-8">
      <h2 className="text-2xl font-bold">Quiz History</h2>

      <div className="mt-5 space-y-4">
        {history.length ? history.map((attempt, index) => (
          <div key={`${attempt.quiz_id}-${index}`} className="border-b border-slate-700 pb-4">
            <p className="font-semibold">{attempt.lesson}</p>
            <p className="text-slate-400 mt-1">
              {attempt.score}/{attempt.total_questions} · {attempt.attempted_at}
            </p>
          </div>
        )) : <p className="text-slate-400">No quiz attempts yet.</p>}
      </div>
    </div>
  );
}
