import { useNavigate } from "react-router-dom";

export default function QuizCard() {
  const navigate = useNavigate();

  return (
    <div className="bg-slate-900 rounded-2xl p-8 shadow-lg">
      <h2 className="text-2xl font-bold">AI Quiz</h2>
      <p className="text-slate-400 mt-2">
        Test your knowledge with an AI-generated quiz.
      </p>
      <button
        onClick={() => navigate("/quiz")}
        className="bg-blue-600 px-6 py-3 rounded-xl mt-5"
      >
        Take Quiz
      </button>
    </div>
  );
}
