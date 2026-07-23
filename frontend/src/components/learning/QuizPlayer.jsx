import { useState } from "react";
import API from "../../services/api";
import QuizQuestion from "./QuizQuestion";

export default function QuizPlayer({ quiz, onScore }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const questions = quiz.questions || [];
  const question = questions[currentQuestion];

  function selectAnswer(answer) {
    setAnswers({ ...answers, [currentQuestion]: answer });
  }

  async function submitQuiz() {
    setSubmitting(true);

    try {
      const response = await API.post("/quiz/submit", {
        questions,
        answers: questions.map((_, index) => answers[index] || ""),
      });
      onScore(response.data);
    } finally {
      setSubmitting(false);
    }
  }

  if (!question) return null;

  return (
    <div className="bg-slate-900 rounded-2xl p-8 space-y-6">
      <p className="text-slate-400">
        Question {currentQuestion + 1} of {questions.length}
      </p>

      <QuizQuestion
        question={question}
        selectedAnswer={answers[currentQuestion]}
        onSelect={selectAnswer}
      />

      <div className="flex justify-between gap-4">
        <button
          onClick={() => setCurrentQuestion((index) => index - 1)}
          disabled={currentQuestion === 0}
          className="bg-slate-700 px-6 py-3 rounded-xl disabled:opacity-50"
        >
          Previous
        </button>

        {currentQuestion < questions.length - 1 ? (
          <button
            onClick={() => setCurrentQuestion((index) => index + 1)}
            className="bg-blue-600 px-6 py-3 rounded-xl"
          >
            Next
          </button>
        ) : (
          <button
            onClick={submitQuiz}
            disabled={submitting}
            className="bg-green-600 px-6 py-3 rounded-xl disabled:bg-slate-700"
          >
            {submitting ? "Submitting..." : "Submit Quiz"}
          </button>
        )}
      </div>
    </div>
  );
}
