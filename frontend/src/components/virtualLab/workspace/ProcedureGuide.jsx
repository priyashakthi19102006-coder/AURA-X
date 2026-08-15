import { useCallback, useEffect, useState } from "react";
import StepAssistant from "./StepAssistant";
import {
  explainProcedureStep,
  getProcedureMentorStep,
} from "../../../services/virtualLabAI";
import StepExplanationModal from "./StepExplanationModal";
import WiringDiagramModal from "./WiringDiagramModal";

const DEFAULT_MENTOR = {
  explanation: "Start this step when you are ready.",
  need_help: "Check the equipment, wiring, and instruction before continuing.",
  repeat_step: "",
  common_mistakes: [],
  safety_tips: [],
  expected_output: "Complete the step and compare your observation with the expected result.",
};

export default function ProcedureGuide({
  experiment,
  onWatchVideo,
}) {
  const procedure = experiment?.procedure || [];

  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [diagramOpen, setDiagramOpen] = useState(false);
  const [mentor, setMentor] = useState(DEFAULT_MENTOR);
  const [mentorLoading, setMentorLoading] = useState(false);
  const [mentorError, setMentorError] = useState("");
  const [awaitingObservation, setAwaitingObservation] = useState(false);

  const totalSteps = procedure.length;
  const currentInstruction = procedure[currentStep] || "";
  const progress =
    totalSteps === 0 ? 0 : (completedSteps.length / totalSteps) * 100;
  const remaining = totalSteps - completedSteps.length;

  const loadMentorStep = useCallback(async (action = "explain", observed = null) => {
    if (!experiment || !currentInstruction || totalSteps === 0) {
      setMentor(DEFAULT_MENTOR);
      return;
    }

    setMentorLoading(true);
    setMentorError("");

    try {
      const response = await getProcedureMentorStep(
        experiment,
        currentInstruction,
        currentStep + 1,
        totalSteps,
        action,
        observed
      );

      setMentor({
        ...DEFAULT_MENTOR,
        ...response,
      });
    } catch {
      setMentorError("AI mentor is temporarily unavailable. You can still follow the step manually.");
      setMentor({
        ...DEFAULT_MENTOR,
        repeat_step: currentInstruction,
        expected_output:
          experiment?.expectedOutput || DEFAULT_MENTOR.expected_output,
      });
    } finally {
      setMentorLoading(false);
    }
  }, [currentInstruction, currentStep, experiment, totalSteps]);

  useEffect(() => {
    setAwaitingObservation(false);
    loadMentorStep("explain");
  }, [loadMentorStep]);

  async function explainStep(step) {
    setOpen(true);
    setLoading(true);

    try {
      const answer = await explainProcedureStep(experiment, step);
      setExplanation(answer);
    } catch {
      setExplanation("Unable to generate explanation.");
    } finally {
      setLoading(false);
    }
  }

  function handleDone() {
    setAwaitingObservation(true);
  }

  async function handleObservedNo() {
    setAwaitingObservation(false);
    await loadMentorStep("retry", false);
  }

  async function handleObservedYes() {
    if (!completedSteps.includes(currentStep)) {
      setCompletedSteps((previousSteps) => [...previousSteps, currentStep]);
    }

    setAwaitingObservation(false);

    if (currentStep < totalSteps - 1) {
      setCurrentStep((previousStep) => previousStep + 1);
      return;
    }

    setCurrentStep(totalSteps);
  }

  async function handleNeedHelp() {
    await loadMentorStep("help");
  }

  async function handleRepeatStep() {
    await loadMentorStep("repeat");
  }

  return (
    <div className="rounded-3xl bg-slate-800 p-8">
      <h2 className="text-3xl font-bold">AI Lab Mentor</h2>
      <p className="mt-2 text-gray-400">Follow one guided step at a time.</p>

      <div className="mt-8">
        <div className="flex justify-between">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>

        <div className="mt-2 h-4 w-full rounded-full bg-slate-700">
          <div
            className="h-4 rounded-full bg-green-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-6">
        <div className="rounded-xl bg-slate-700 p-4">
          <h3 className="text-lg font-bold">Completed</h3>
          <p className="mt-2 text-3xl">
            {completedSteps.length}/{totalSteps}
          </p>
        </div>

        <div className="rounded-xl bg-slate-700 p-4">
          <h3 className="text-lg font-bold">Remaining</h3>
          <p className="mt-2 text-3xl">{remaining}</p>
        </div>
      </div>

      {currentStep < totalSteps ? (
        <div className="mt-10">
          <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/70 p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">
                  Step {currentStep + 1} of {totalSteps}
                </p>
                <h3 className="mt-3 text-2xl font-bold">{currentInstruction}</h3>
              </div>

              <button
                type="button"
                onClick={handleDone}
                disabled={mentorLoading || awaitingObservation}
                className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-700"
              >
                Done
              </button>
            </div>

            <div className="mt-6 rounded-xl bg-slate-800 p-5">
              <h4 className="font-semibold text-cyan-200">AI Explanation</h4>
              <p className="mt-3 whitespace-pre-line text-slate-200">
                {mentorLoading ? "AI mentor is preparing this step..." : mentor.explanation}
              </p>
              {mentorError ? (
                <p className="mt-3 text-sm text-amber-300">{mentorError}</p>
              ) : null}
            </div>

            {awaitingObservation ? (
              <div className="mt-6 rounded-xl border border-amber-400/40 bg-amber-400/10 p-5">
                <h4 className="text-lg font-semibold text-amber-100">
                  Did you observe the expected output?
                </h4>
                <p className="mt-2 text-slate-200">{mentor.expected_output}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleObservedYes}
                    className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold transition hover:bg-emerald-500"
                  >
                    Yes, Next Step
                  </button>
                  <button
                    type="button"
                    onClick={handleObservedNo}
                    className="rounded-xl bg-rose-600 px-5 py-3 font-semibold transition hover:bg-rose-500"
                  >
                    No, Explain Again
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <button
              type="button"
              onClick={handleNeedHelp}
              disabled={mentorLoading}
              className="rounded-xl bg-violet-600 px-5 py-3 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:bg-slate-700"
            >
              Need Help
            </button>
            <button
              type="button"
              onClick={handleRepeatStep}
              disabled={mentorLoading}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-700"
            >
              Repeat Step
            </button>
            <button
              type="button"
              onClick={() => explainStep(currentInstruction)}
              disabled={mentorLoading}
              className="rounded-xl bg-slate-700 px-5 py-3 font-semibold transition hover:bg-slate-600 disabled:cursor-not-allowed"
            >
              More Detail
            </button>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <div className="rounded-2xl bg-slate-700 p-5">
              <h4 className="font-semibold">Common Mistakes</h4>
              <div className="mt-3 space-y-2 text-slate-200">
                {mentor.common_mistakes.length ? (
                  mentor.common_mistakes.map((mistake) => (
                    <p key={mistake}>{mistake}</p>
                  ))
                ) : (
                  <p>No common mistakes listed for this step yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-700 p-5">
              <h4 className="font-semibold">Safety Tips</h4>
              <div className="mt-3 space-y-2 text-slate-200">
                {mentor.safety_tips.length ? (
                  mentor.safety_tips.map((tip) => (
                    <p key={tip}>{tip}</p>
                  ))
                ) : (
                  <p>Work carefully and verify each connection before powering the setup.</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-700 p-5">
              <h4 className="font-semibold">Expected Output</h4>
              <p className="mt-3 text-slate-200">{mentor.expected_output}</p>
            </div>
          </div>

          <StepAssistant
            step={currentInstruction}
            experiment={experiment}
            onExplainStep={explainStep}
            onShowDiagram={() => setDiagramOpen(true)}
            onWatchVideo={onWatchVideo}
          />
        </div>
      ) : (
        <div className="mt-10 text-center">
          <h2 className="text-4xl font-bold text-green-400">
            Experiment Completed
          </h2>
          <p className="mt-4 text-gray-400">
            Great job! You completed all practical steps.
          </p>
        </div>
      )}

      <div className="mt-10">
        <h3 className="text-2xl font-bold">Completed Steps</h3>

        <div className="mt-4 space-y-3">
          {completedSteps.map((stepIndex) => (
            <div key={stepIndex} className="rounded-xl bg-green-900 p-4">
              {procedure[stepIndex]}
            </div>
          ))}
        </div>
      </div>

      <StepExplanationModal
        open={open}
        loading={loading}
        explanation={explanation}
        onClose={() => setOpen(false)}
      />

      <WiringDiagramModal
        open={diagramOpen}
        diagram={experiment?.wiringDiagram}
        experimentTitle={experiment?.title || "Virtual Lab Experiment"}
        onClose={() => setDiagramOpen(false)}
      />
    </div>
  );
}
