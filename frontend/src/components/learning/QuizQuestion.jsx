export default function QuizQuestion({ question, selectedAnswer, onSelect }) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">{question.question}</h2>

      <div className="space-y-3">
        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => onSelect(option)}
            className={`w-full text-left p-4 rounded-xl border ${
              selectedAnswer === option
                ? "bg-blue-600 border-blue-400"
                : "bg-slate-800 border-slate-700"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
