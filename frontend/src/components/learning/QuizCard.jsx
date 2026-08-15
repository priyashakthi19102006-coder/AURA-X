import { useNavigate } from "react-router-dom";
import Button from "../ui/Button";
import Card from "../ui/Card";

export default function QuizCard() {
  const navigate = useNavigate();

  return (
    <Card className="p-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-violet-300">
            Knowledge Check
          </p>
          <h2 className="mt-2 text-2xl font-bold">AI Quiz</h2>
          <p className="mt-2 text-slate-400">
            Test your knowledge with an AI-generated quiz.
          </p>
        </div>
        <Button onClick={() => navigate("/quiz")}>Take Quiz</Button>
      </div>
    </Card>
  );
}
