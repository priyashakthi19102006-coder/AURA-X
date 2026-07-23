export default function QuizResult({ result }) {
  const accuracy = result.total
    ? Math.round((result.score / result.total) * 100)
    : 0;
  const message = accuracy >= 80 ? "Excellent" : accuracy >= 60 ? "Good Job" : "Keep Practicing";

  return (
    <div className="bg-slate-900 rounded-2xl p-8 text-center">
      <h2 className="text-3xl font-bold">Quiz Result</h2>
      <p className="text-5xl font-bold text-green-400 mt-6">
        {result.score} / {result.total}
      </p>
      <p className="text-slate-400 mt-4">Accuracy: {accuracy}%</p>
      <p className="text-xl font-semibold mt-4">{message}</p>
    </div>
  );
}
