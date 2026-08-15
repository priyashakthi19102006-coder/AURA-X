import { useCallback, useEffect, useMemo, useState } from "react";
import API from "../../../services/api";

const QUIZ_DURATION_SECONDS = 300;
const MAX_QUESTIONS = 6;

function shuffleItems(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function uniqueItems(items) {
  return items.filter(
    (item, index, source) =>
      typeof item === "string" &&
      item.trim() &&
      source.findIndex((value) => value === item) === index
  );
}

function buildOptions(correctAnswer, distractors) {
  const fallbackOptions = [
    "Review the experiment theory",
    "Skip the procedure",
    "Ignore the expected output",
  ];
  const options = uniqueItems([
    correctAnswer,
    ...distractors,
    ...fallbackOptions,
  ]).slice(0, 4);

  return shuffleItems(options);
}

function normalizeProvidedQuestion(item, index, experiment) {
  if (!item || typeof item !== "object") {
    return null;
  }

  const question = item.question || item.title || item.prompt;
  const correctAnswer = item.correctAnswer || item.answer;
  const options = Array.isArray(item.options) ? item.options : [];

  if (!question || !correctAnswer || options.length < 2) {
    return null;
  }

  return {
    id: `${experiment.id || "experiment"}-provided-${index}`,
    question,
    options: shuffleItems(uniqueItems([correctAnswer, ...options])),
    correctAnswer,
    explanation:
      item.explanation ||
      `The correct answer is based on the quiz data for ${experiment.title}.`,
  };
}

function buildGeneratedQuestions(experiment) {
  if (!experiment) {
    return [];
  }

  const procedure = Array.isArray(experiment.procedure)
    ? experiment.procedure
    : [];
  const equipment = Array.isArray(experiment.equipment)
    ? experiment.equipment
    : [];
  const questionPool = [];
  const commonDistractors = uniqueItems([
    experiment.title,
    experiment.duration,
    experiment.level,
    experiment.objective,
    experiment.expectedOutput,
    ...procedure,
    ...equipment,
  ]);

  if (experiment.objective) {
    questionPool.push({
      id: `${experiment.id || "experiment"}-objective`,
      question: "What is the main objective of this experiment?",
      correctAnswer: experiment.objective,
      options: buildOptions(experiment.objective, commonDistractors),
      explanation: "The objective states the primary learning outcome.",
    });
  }

  if (procedure.length > 0) {
    questionPool.push({
      id: `${experiment.id || "experiment"}-first-step`,
      question: "Which procedure step should be performed first?",
      correctAnswer: procedure[0],
      options: buildOptions(procedure[0], procedure.slice(1)),
      explanation: "The simulation and practical workflow begin with the first procedure step.",
    });
  }

  if (procedure.length > 1) {
    const finalStep = procedure[procedure.length - 1];
    questionPool.push({
      id: `${experiment.id || "experiment"}-final-step`,
      question: "Which procedure step completes the experiment workflow?",
      correctAnswer: finalStep,
      options: buildOptions(finalStep, procedure.slice(0, -1)),
      explanation: "The final procedure step closes the practical workflow.",
    });
  }

  if (equipment.length > 0) {
    questionPool.push({
      id: `${experiment.id || "experiment"}-equipment`,
      question: "Which item is part of the required equipment?",
      correctAnswer: equipment[0],
      options: buildOptions(equipment[0], equipment.slice(1)),
      explanation: "This item appears in the experiment equipment list.",
    });
  }

  if (experiment.expectedOutput) {
    questionPool.push({
      id: `${experiment.id || "experiment"}-output`,
      question: "What expected output should be observed?",
      correctAnswer: experiment.expectedOutput,
      options: buildOptions(experiment.expectedOutput, commonDistractors),
      explanation: "The expected output defines the successful result of the experiment.",
    });
  }

  if (experiment.level) {
    questionPool.push({
      id: `${experiment.id || "experiment"}-level`,
      question: "What difficulty level is assigned to this experiment?",
      correctAnswer: experiment.level,
      options: buildOptions(experiment.level, [
        "Beginner",
        "Intermediate",
        "Advanced",
      ]),
      explanation: "The level is taken from the experiment metadata.",
    });
  }

  if (experiment.duration) {
    questionPool.push({
      id: `${experiment.id || "experiment"}-duration`,
      question: "What is the listed duration for this experiment?",
      correctAnswer: experiment.duration,
      options: buildOptions(experiment.duration, [
        "15 mins",
        "30 mins",
        "60 mins",
        "90 mins",
      ]),
      explanation: "The duration is taken from the experiment metadata.",
    });
  }

  return questionPool;
}

function buildQuizQuestions(experiment) {
  const providedQuestions = Array.isArray(experiment?.quiz)
    ? experiment.quiz
        .map((item, index) => normalizeProvidedQuestion(item, index, experiment))
        .filter(Boolean)
    : [];

  const questions =
    providedQuestions.length > 0
      ? providedQuestions
      : buildGeneratedQuestions(experiment);

  return shuffleItems(questions).slice(0, MAX_QUESTIONS);
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function getStoredUserId() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return user?.id || null;
  } catch {
    return null;
  }
}

export default function QuizPanel({ experiment }) {
  const questions = useMemo(() => buildQuizQuestions(experiment), [experiment]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION_SECONDS);
  const [result, setResult] = useState(null);
  const [saveStatus, setSaveStatus] = useState("");

  const currentQuestion = questions[currentQuestionIndex];
  const answeredCount = Object.keys(answers).length;
  const progress =
    questions.length === 0
      ? 0
      : Math.round((answeredCount / questions.length) * 100);

  const submitQuiz = useCallback(() => {
    if (result || questions.length === 0) {
      return;
    }

    const review = questions.map((question, index) => {
      const selectedAnswer = answers[index] || "";
      const isCorrect = selectedAnswer === question.correctAnswer;

      return {
        ...question,
        selectedAnswer,
        isCorrect,
      };
    });
    const score = review.filter((item) => item.isCorrect).length;
    const percentage = Math.round((score / questions.length) * 100);

    setResult({
      score,
      total: questions.length,
      percentage,
      review,
    });
  }, [answers, questions, result]);

  useEffect(() => {
    if (result || questions.length === 0) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((seconds) => {
        if (seconds <= 1) {
          window.clearInterval(timer);
          submitQuiz();
          return 0;
        }

        return seconds - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [questions.length, result, submitQuiz]);

  useEffect(() => {
    if (!result || !experiment) {
      return undefined;
    }

    let isActive = true;

    async function saveScore() {
      setSaveStatus("Saving score...");

      try {
        await API.post("/virtual-lab/quiz/save", {
          user_id: getStoredUserId(),
          experiment_id: experiment.id || "virtual-lab-experiment",
          experiment_title: experiment.title || "Virtual Lab Experiment",
          score: result.score,
          total_questions: result.total,
          percentage: result.percentage,
        });

        if (isActive) {
          setSaveStatus("Score saved.");
        }
      } catch {
        if (isActive) {
          setSaveStatus("Score could not be saved.");
        }
      }
    }

    saveScore();

    return () => {
      isActive = false;
    };
  }, [experiment, result]);

  function selectAnswer(answer) {
    if (result) {
      return;
    }

    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [currentQuestionIndex]: answer,
    }));
  }

  if (!experiment) {
    return (
      <div className="rounded-2xl border border-slate-700 bg-slate-900/70 p-8">
        <h2 className="text-3xl font-bold">Quiz</h2>
        <p className="mt-4 text-slate-300">
          This experiment could not be loaded, so the quiz is unavailable.
        </p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-700 bg-slate-900/70 p-8">
        <h2 className="text-3xl font-bold">Quiz</h2>
        <p className="mt-4 text-slate-300">
          Add experiment details such as objective, procedure, equipment, level,
          or duration to enable a quiz.
        </p>
      </div>
    );
  }

  if (result) {
    return (
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-emerald-300">
            Quiz Score
          </p>
          <h2 className="mt-3 text-4xl font-bold">
            {result.score}/{result.total}
          </h2>
          <p className="mt-2 text-slate-300">
            {result.percentage}% correct. {saveStatus}
          </p>
        </section>

        <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-8">
          <h3 className="text-2xl font-bold">Review</h3>
          <div className="mt-6 space-y-4">
            {result.review.map((item, index) => (
              <article
                key={item.id}
                className={`rounded-xl border p-5 ${
                  item.isCorrect
                    ? "border-emerald-500/40 bg-emerald-500/10"
                    : "border-rose-500/40 bg-rose-500/10"
                }`}
              >
                <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
                  Question {index + 1}
                </p>
                <h4 className="mt-2 font-semibold text-white">
                  {item.question}
                </h4>
                <p className="mt-3 text-sm text-slate-300">
                  Your answer: {item.selectedAnswer || "Not answered"}
                </p>
                <p className="mt-1 text-sm text-slate-300">
                  Correct answer: {item.correctAnswer}
                </p>
                <p className="mt-3 rounded-lg bg-slate-950/50 p-3 text-sm leading-6 text-slate-200">
                  {item.explanation}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-700 pb-6">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
          Quiz
        </p>
        <h2 className="mt-3 text-3xl font-bold">{experiment.title}</h2>
      </header>

      <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="text-sm text-slate-400">Timer</p>
            <p className="mt-1 text-2xl font-bold">{formatTime(timeLeft)}</p>
          </div>
          <div>
            <p className="text-sm text-slate-400">Question</p>
            <p className="mt-1 text-2xl font-bold">
              {currentQuestionIndex + 1}/{questions.length}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-400">Answered</p>
            <p className="mt-1 text-2xl font-bold">
              {answeredCount}/{questions.length}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between text-sm text-slate-300">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-cyan-400 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-8">
        <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
          Question {currentQuestionIndex + 1}
        </p>
        <h3 className="mt-3 text-2xl font-bold leading-8">
          {currentQuestion.question}
        </h3>

        <div className="mt-6 grid gap-3">
          {currentQuestion.options.map((option) => {
            const selected = answers[currentQuestionIndex] === option;

            return (
              <button
                key={option}
                type="button"
                onClick={() => selectAnswer(option)}
                className={`rounded-xl border px-5 py-4 text-left transition ${
                  selected
                    ? "border-cyan-400 bg-cyan-500/10 text-cyan-100"
                    : "border-slate-700 bg-slate-950/50 text-slate-200 hover:border-slate-500"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() =>
            setCurrentQuestionIndex((index) => Math.max(index - 1, 0))
          }
          disabled={currentQuestionIndex === 0}
          className="rounded-xl border border-slate-600 px-6 py-3 font-semibold text-slate-100 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Previous
        </button>

        <div className="flex flex-col gap-3 sm:flex-row">
          {currentQuestionIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() =>
                setCurrentQuestionIndex((index) =>
                  Math.min(index + 1, questions.length - 1)
                )
              }
              className="rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
            >
              Next
            </button>
          ) : null}

          <button
            type="button"
            onClick={submitQuiz}
            className="rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}
