import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  evaluateVivaAnswer,
  fetchVivaQuestion,
} from "../../../services/virtualLabAI";

const TOTAL_VIVA_QUESTIONS = 5;

export default function VivaPanel({ experiment }) {
  const recognitionRef = useRef(null);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [questionNumber, setQuestionNumber] = useState(1);
  const [askedQuestions, setAskedQuestions] = useState([]);
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState(null);
  const [scores, setScores] = useState([]);
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");
  const [started, setStarted] = useState(false);

  const averageScore = useMemo(() => {
    if (!scores.length) {
      return 0;
    }

    const total = scores.reduce((sum, score) => sum + score, 0);
    return total / scores.length;
  }, [scores]);

  const loadQuestion = useCallback(async (nextQuestionNumber, previousQuestions) => {
    if (!experiment) {
      return;
    }

    if (nextQuestionNumber === 1) {
      setAskedQuestions([]);
      setScores([]);
      setCompleted(false);
      setEvaluation(null);
      setAnswer("");
    }

    setLoadingQuestion(true);
    setError("");

    try {
      const response = await fetchVivaQuestion(
        experiment,
        nextQuestionNumber,
        previousQuestions
      );

      setCurrentQuestion(response.question);
      setQuestionNumber(response.question_number);
      setAnswer("");
      setEvaluation(null);
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to load viva question.");
    } finally {
      setLoadingQuestion(false);
    }
  }, [experiment]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const handleMicrophoneClick = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    if (!recognitionRef.current) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = "en-US";
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onstart = () => {
        setIsListening(true);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setError("Microphone input failed. Please try again.");
      };

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript || "";
        setAnswer((previousAnswer) => `${previousAnswer} ${transcript}`.trim());
      };
    }

    setError("");
    recognitionRef.current.start();
  };

  const handleSubmit = async () => {
    if (!answer.trim()) {
      setError("Please provide an answer before submitting.");
      return;
    }

    setSubmittingAnswer(true);
    setError("");

    try {
      const result = await evaluateVivaAnswer(currentQuestion, answer.trim());
      const numericScore = Number(result.score);

      setEvaluation(result);
      setScores((previousScores) => [...previousScores, numericScore]);

      const updatedAskedQuestions = [...askedQuestions, currentQuestion];
      setAskedQuestions(updatedAskedQuestions);

      if (questionNumber >= TOTAL_VIVA_QUESTIONS) {
        setCompleted(true);
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.error || "Unable to evaluate the answer right now."
      );
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const handleNextQuestion = async () => {
    const nextQuestionNumber = questionNumber + 1;

    if (nextQuestionNumber > TOTAL_VIVA_QUESTIONS) {
      setCompleted(true);
      return;
    }

    await loadQuestion(nextQuestionNumber, askedQuestions);
  };

  const handleStartViva = async () => {
    setStarted(true);
    await loadQuestion(1, []);
  };

  if (!experiment) {
    return <p className="text-red-400">Experiment data is unavailable for viva.</p>;
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-slate-900 p-6">
        <h2 className="text-3xl font-bold">🎤 AI Viva</h2>
        <p className="mt-2 text-gray-400">
          Question {Math.min(questionNumber, TOTAL_VIVA_QUESTIONS)} of {TOTAL_VIVA_QUESTIONS}
        </p>
      </div>

      <div className="rounded-2xl bg-slate-900 p-6">
        <h3 className="text-xl font-semibold">Question Card</h3>
        {!started ? (
          <button
            type="button"
            onClick={handleStartViva}
            className="mt-4 rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700"
          >
            Start Viva
          </button>
        ) : loadingQuestion ? (
          <p className="mt-4 text-gray-300">Generating viva question...</p>
        ) : (
          <p className="mt-4 text-gray-100">{currentQuestion || "No question available."}</p>
        )}
      </div>

      <div className="rounded-2xl bg-slate-900 p-6 space-y-4">
        <button
          type="button"
          onClick={handleMicrophoneClick}
          className={`rounded-xl px-5 py-3 font-semibold ${
            isListening ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {isListening ? "🎙️ Stop Listening" : "🎤 Microphone Button"}
        </button>

        <div>
          <label className="block text-lg font-semibold mb-2">Answer Box</label>
          <textarea
            className="w-full min-h-40 rounded-xl bg-slate-800 p-4 text-white"
            placeholder="Type or speak your answer here..."
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            disabled={submittingAnswer || completed}
          />
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!started || loadingQuestion || submittingAnswer || completed}
          className="rounded-xl bg-green-600 px-6 py-3 font-semibold disabled:bg-slate-700"
        >
          {submittingAnswer ? "Evaluating..." : "Submit"}
        </button>
      </div>

      {error && <p className="text-red-400">{error}</p>}

      {evaluation && (
        <div className="rounded-2xl bg-slate-900 p-6">
          <h3 className="text-xl font-semibold">Evaluation Card</h3>

          <p className="mt-4 text-lg">
            <span className="font-semibold">Score:</span> {Number(evaluation.score).toFixed(1)} / 10
          </p>

          <div className="mt-4">
            <h4 className="font-semibold">Strengths</h4>
            {evaluation.strengths?.length ? (
              <ul className="list-disc list-inside mt-2 text-gray-200 space-y-1">
                {evaluation.strengths.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-gray-400">No strengths listed.</p>
            )}
          </div>

          <div className="mt-4">
            <h4 className="font-semibold">Weaknesses</h4>
            {evaluation.weaknesses?.length ? (
              <ul className="list-disc list-inside mt-2 text-gray-200 space-y-1">
                {evaluation.weaknesses.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-gray-400">No weaknesses listed.</p>
            )}
          </div>

          <p className="mt-5 text-cyan-300 font-semibold">
            Average Score: {averageScore.toFixed(2)} / 10
          </p>

          {!completed ? (
            <button
              type="button"
              onClick={handleNextQuestion}
              className="mt-6 rounded-xl bg-purple-600 px-6 py-3 font-semibold hover:bg-purple-700"
            >
              Next Question
            </button>
          ) : (
            <p className="mt-6 text-green-400 font-semibold">
              Viva completed after {TOTAL_VIVA_QUESTIONS} questions.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
