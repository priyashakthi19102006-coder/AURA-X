import { useCallback, useMemo, useRef, useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import API from "../../../services/api";

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null") || {};
  } catch {
    return {};
  }
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

function schemaTables(schema = {}) {
  return Object.entries(schema).map(([table, definition]) => ({
    table,
    columns: definition.columns || [],
    rows: definition.rows || [],
  }));
}

function configureSqlEditor(monaco) {
  monaco.languages.registerCompletionItemProvider("sql", {
    provideCompletionItems: () => ({
      suggestions: [
        "SELECT", "FROM", "WHERE", "JOIN", "LEFT JOIN", "GROUP BY", "HAVING",
        "ORDER BY", "COUNT", "AVG", "SUM", "MIN", "MAX", "AS", "ON"
      ].map((keyword) => ({
        label: keyword,
        kind: monaco.languages.CompletionItemKind.Keyword,
        insertText: keyword,
      })),
    }),
  });
}

function SqlEditor({ value, onChange, onRun, readOnly = false }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
      <Editor
        height="320px"
        defaultLanguage="sql"
        theme="vs-dark"
        value={value}
        beforeMount={configureSqlEditor}
        onChange={(nextValue) => onChange(nextValue || "")}
        onMount={(editor, monaco) => {
          if (onRun) {
            editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, onRun);
          }
        }}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: "on",
          wordWrap: "on",
          tabSize: 2,
          readOnly,
          automaticLayout: true,
          scrollBeyondLastLine: false,
          quickSuggestions: true,
        }}
      />
    </div>
  );
}

export default function FinalTestPanel({ experiment, onAssessmentModeChange }) {
  const user = useMemo(() => getStoredUser(), []);
  const [phase, setPhase] = useState("ready");
  const [session, setSession] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [marked, setMarked] = useState({});
  const [remaining, setRemaining] = useState(0);
  const [violations, setViolations] = useState(0);
  const [warning, setWarning] = useState("");
  const [result, setResult] = useState(null);
  const [codingRun, setCodingRun] = useState({});
  const lastBlurAt = useRef(0);
  const submittingRef = useRef(false);
  const saveAnswerTimerRef = useRef(null);

  const currentQuestion = questions[currentIndex];
  const mcqQuestions = questions.filter((question) => question.section === "mcq");
  const codingQuestions = questions.filter((question) => question.section === "coding");

  const submitTest = useCallback(async (reason = "manual") => {
    if (!session || submittingRef.current || result) return;
    if (reason === "manual") {
      const unanswered = questions.filter((question) => !answers[question.id]?.trim()).length;
      const reviewCount = Object.values(marked).filter(Boolean).length;
      const ok = window.confirm(`Submit final test?\nUnanswered questions: ${unanswered}\nMarked for review: ${reviewCount}`);
      if (!ok) return;
    }

    submittingRef.current = true;
    try {
      const response = await API.post("/virtual-lab/dbms/final-test/submit", {
        user_id: user.id || 1,
        session_id: session.session_id,
        answers,
      });
      setResult(response.data);
      setPhase("submitted");
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (error) {
      setWarning(error.response?.data?.error || "Unable to submit test.");
      submittingRef.current = false;
    }
  }, [answers, marked, questions, result, session, user.id]);

  async function startTest() {
    setWarning("");
    setPhase("starting");
    try {
      await document.documentElement.requestFullscreen();
      const response = await API.post("/virtual-lab/dbms/final-test/start", {
        user_id: user.id || 1,
        experiment_id: experiment?.id || "dbms",
        experiment_title: experiment?.title || "DBMS Virtual Lab",
        duration_seconds: experiment?.testConfig?.durationSeconds || 1800,
      });
      setSession(response.data);
      setQuestions(response.data.questions || []);
      setAnswers(response.data.answers || {});
      setRemaining(response.data.remaining_seconds || 0);
      setViolations(response.data.violations || 0);
      setCurrentIndex(0);
      setPhase("active");
    } catch (error) {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      setPhase("ready");
      setWarning(
        error?.name === "TypeError" || error?.name === "NotAllowedError"
          ? "Fullscreen is required for this assessment. Please allow fullscreen and start the test again."
          : error.response?.data?.error || "Fullscreen is required for this test."
      );
    }
  }

  const recordViolation = useCallback(async (eventType) => {
    if (!session || phase !== "active" || result) return;
    try {
      const response = await API.post("/virtual-lab/dbms/final-test/malpractice", {
        user_id: user.id || 1,
        session_id: session.session_id,
        event_type: eventType,
        question_id: currentQuestion?.id,
      });
      const count = response.data.count || 0;
      setViolations(count);
      setWarning(
        count >= 3
          ? "Assessment invalidated. The test is being submitted automatically."
          : count === 2
            ? "Final warning. Another integrity violation will automatically terminate the assessment."
            : "Assessment integrity warning. This activity has been recorded."
      );
      if (response.data.locked) {
        submitTest("malpractice");
      }
    } catch {
      setWarning("Unable to record test integrity event.");
    }
  }, [currentQuestion?.id, phase, result, session, submitTest, user.id]);

  useEffect(() => {
    onAssessmentModeChange?.(phase === "active" && !result);
    return () => onAssessmentModeChange?.(false);
  }, [onAssessmentModeChange, phase, result]);

  useEffect(() => {
    if (phase !== "active" || result) return undefined;
    const timer = window.setInterval(() => {
      setRemaining((seconds) => {
        if (seconds <= 1) {
          window.clearInterval(timer);
          submitTest("time");
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, result, submitTest]);

  useEffect(() => {
    if (phase !== "active" || result) return undefined;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") recordViolation("TAB_SWITCH");
    };
    const onBlur = () => {
      const now = Date.now();
      if (now - lastBlurAt.current > 2000) {
        lastBlurAt.current = now;
        recordViolation("WINDOW_BLUR");
      }
    };
    const onFullscreen = () => {
      if (!document.fullscreenElement) {
        recordViolation("FULLSCREEN_EXIT");
        setWarning("FULLSCREEN EXIT DETECTED. Fullscreen is required during the final test.");
      }
    };
    const onClipboard = (event, type) => {
      event.preventDefault();
      recordViolation(type);
    };
    const onCopy = (event) => onClipboard(event, "COPY_ATTEMPT");
    const onPaste = (event) => onClipboard(event, "PASTE_ATTEMPT");
    const onCut = (event) => onClipboard(event, "CUT_ATTEMPT");
    const onContextMenu = (event) => {
      event.preventDefault();
      recordViolation("CONTEXT_MENU");
    };
    const onKeyDown = (event) => {
      const key = event.key.toLowerCase();
      const shortcut =
        key === "f12" ||
        ((event.ctrlKey || event.metaKey) && ["c", "v", "x", "a", "p", "u"].includes(key)) ||
        ((event.ctrlKey || event.metaKey) && event.shiftKey && ["i", "j", "c"].includes(key)) ||
        key === "printscreen";
      if (shortcut) {
        event.preventDefault();
        recordViolation(key === "printscreen" ? "PRINT_SCREEN_ATTEMPT" : "KEYBOARD_SHORTCUT_ATTEMPT");
      }
    };
    const onResize = () => {
      if (window.outerWidth - window.innerWidth > 180 || window.outerHeight - window.innerHeight > 180) {
        recordViolation("DEVTOOLS_ATTEMPT");
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    document.addEventListener("fullscreenchange", onFullscreen);
    document.addEventListener("copy", onCopy);
    document.addEventListener("paste", onPaste);
    document.addEventListener("cut", onCut);
    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("fullscreenchange", onFullscreen);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("paste", onPaste);
      document.removeEventListener("cut", onCut);
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [phase, recordViolation, result]);

  function updateAnswer(value) {
    setAnswers((current) => ({ ...current, [currentQuestion.id]: value }));
    if (!session?.session_id || !currentQuestion?.id) return;
    window.clearTimeout(saveAnswerTimerRef.current);
    saveAnswerTimerRef.current = window.setTimeout(() => {
      API.post("/virtual-lab/dbms/final-test/answer", {
        session_id: session.session_id,
        question_id: currentQuestion.id,
        answer: value,
      }).catch(() => {});
    }, 300);
  }

  async function runVisibleTests() {
    if (!currentQuestion || currentQuestion.type !== "sql") return;
    try {
      const response = await API.post("/virtual-lab/dbms/final-test/coding/run", {
        session_id: session.session_id,
        question_id: currentQuestion.id,
        query: answers[currentQuestion.id] || "",
      });
      setCodingRun((current) => ({ ...current, [currentQuestion.id]: response.data }));
    } catch (error) {
      setCodingRun((current) => ({
        ...current,
        [currentQuestion.id]: { error: error.response?.data?.error || "Visible test run failed." },
      }));
    }
  }

  if (!experiment) {
    return <p className="rounded-2xl bg-slate-900 p-8 text-slate-300">Experiment unavailable.</p>;
  }

  if (phase === "ready" || phase === "starting") {
    return (
      <div className="space-y-6">
        <header className="border-b border-slate-700 pb-6">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">DBMS Final Test</p>
          <h2 className="mt-3 text-3xl font-bold">Start Final Test</h2>
          <p className="mt-2 text-slate-300">13 questions: Section A has 10 MCQs, Section B has 3 SQL coding problems. Fullscreen is required.</p>
        </header>
        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
          <div className="grid gap-4 md:grid-cols-3">
            <p className="rounded-xl bg-slate-950 p-4">MCQ Marks: 40</p>
            <p className="rounded-xl bg-slate-950 p-4">Coding Marks: 60</p>
            <p className="rounded-xl bg-slate-950 p-4">Pass: 60%</p>
          </div>
          <button
            type="button"
            onClick={startTest}
            disabled={phase === "starting"}
            className="mt-6 rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950 disabled:opacity-60"
          >
            {phase === "starting" ? "Starting..." : "Start Final Test"}
          </button>
          {warning ? <p className="mt-4 rounded-xl bg-amber-500/10 p-4 text-amber-100">{warning}</p> : null}
        </section>
      </div>
    );
  }

  if (result) {
    const passed = result.passed && !result.invalidated;
    return (
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">DBMS Final Test Result</p>
          <h2 className="mt-3 text-4xl font-bold">Final Test Completed</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            <p className="rounded-xl bg-slate-950 p-4">MCQ: {result.mcq_score} / {result.mcq_total}</p>
            <p className="rounded-xl bg-slate-950 p-4">Coding: {result.coding_score} / {result.coding_total}</p>
            <p className="rounded-xl bg-slate-950 p-4">Total: {result.score} / 100</p>
            <p className="rounded-xl bg-slate-950 p-4">Percentage: {result.percentage}%</p>
          </div>
          <div className="mt-5 grid gap-3 text-lg text-slate-200 md:grid-cols-3">
            <p>Malpractice Violations: {result.violations ?? violations}</p>
            <p>Assessment Status: {result.assessment_status || (passed ? "PASSED" : "FAILED")}</p>
            <p>Certificate: {result.certificate_status || (passed ? "UNLOCKED" : "LOCKED")}</p>
          </div>
          {!passed ? (
            <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-semibold">
              Retake Test
            </button>
          ) : null}
        </section>
      </div>
    );
  }

  const activeRun = currentQuestion?.type === "sql" ? codingRun[currentQuestion.id] : null;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 rounded-2xl border border-slate-700 bg-slate-900 p-5 md:grid-cols-3">
        <div><p className="text-sm text-slate-400">Time Remaining</p><p className="text-2xl font-bold">{formatTime(remaining)}</p></div>
        <div><p className="text-sm text-slate-400">Question</p><p className="text-2xl font-bold">{currentIndex + 1}/{questions.length}</p></div>
        <div><p className="text-sm text-slate-400">Violations</p><p className="text-2xl font-bold">{violations}/3</p></div>
      </section>

      {warning ? (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-amber-100 md:flex-row md:items-center md:justify-between">
          <p>{warning}</p>
          {!document.fullscreenElement ? (
            <button type="button" onClick={() => document.documentElement.requestFullscreen().catch(() => setWarning("Fullscreen is required for this assessment. Please allow fullscreen and start the test again."))} className="rounded-lg bg-amber-300 px-4 py-2 text-sm font-semibold text-slate-950">
              Return to Fullscreen
            </button>
          ) : null}
        </div>
      ) : null}

      <section className="grid gap-5 lg:grid-cols-[minmax(260px,360px)_1fr_280px]">
        <article className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
            {currentQuestion?.section === "coding" ? "Part B - SQL Coding" : "Part A - MCQ"} - Question {currentIndex + 1}
          </p>
          <h3 className="mt-3 text-2xl font-bold leading-8">
            {currentQuestion?.question || currentQuestion?.problemStatement}
          </h3>

          {currentQuestion?.type === "sql" ? (
            <div className="mt-5 space-y-4">
              <div className="rounded-xl bg-slate-950 p-4 text-sm text-slate-300">
                <p className="font-semibold text-cyan-200">Problem Statement</p>
                <p className="mt-2">{currentQuestion.problemStatement}</p>
                <p className="mt-4 font-semibold text-cyan-200">Input Schema</p>
                {schemaTables(currentQuestion.schema).map((table) => (
                  <p key={table.table} className="mt-2">{table.table}: {table.columns.join(", ")}</p>
                ))}
                <p className="mt-4 font-semibold text-cyan-200">Output Requirements</p>
                <p>{currentQuestion.expectedOutput}</p>
                <p className="mt-4 font-semibold text-cyan-200">Constraints</p>
                {(currentQuestion.constraints || []).map((item) => <p key={item}>- {item}</p>)}
              </div>
            </div>
          ) : (
            <div className="mt-6 grid gap-3">
              {(currentQuestion?.options || []).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => updateAnswer(option)}
                  className={`rounded-xl border px-5 py-4 text-left ${answers[currentQuestion.id] === option ? "border-cyan-400 bg-cyan-500/10 text-cyan-100" : "border-slate-700 bg-slate-950 text-slate-200"}`}
                >
                  {option}
                </button>
              ))}
            </div>
          )}
        </article>

        {currentQuestion?.type === "sql" ? (
          <main className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-bold">SQL Editor</h3>
              <span className="text-xs text-slate-400">Ctrl+Enter runs visible tests</span>
            </div>
            <SqlEditor value={answers[currentQuestion.id] || ""} onChange={updateAnswer} onRun={runVisibleTests} />
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={runVisibleTests} className="rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950">Run Code</button>
              <button type="button" onClick={() => updateAnswer("")} className="rounded-xl border border-slate-600 px-5 py-3 font-semibold">Clear Code</button>
              <button type="button" onClick={() => updateAnswer(currentQuestion.starterSql || "")} className="rounded-xl border border-slate-600 px-5 py-3 font-semibold">Reset Code</button>
            </div>
            <div className="mt-4 rounded-xl bg-slate-950 p-4 font-mono text-sm text-slate-300">
              <p>&gt; {activeRun ? "Run completed." : "Console ready."}</p>
              {activeRun?.error ? <p className="mt-2 text-rose-200">ERROR: {activeRun.error}</p> : null}
              {activeRun?.tests?.map((test, index) => (
                <p key={`${test.name}-${index}`} className={test.passed ? "text-emerald-300" : "text-rose-200"}>
                  {test.passed ? "OK" : "FAIL"} Test Case {index + 1} {test.passed ? "passed" : "failed"}
                </p>
              ))}
              {activeRun && !activeRun.error ? (
                <>
                  <p className="mt-2">Passed: {activeRun.passed_tests}/{activeRun.total_tests}</p>
                  <p>Execution Time: {activeRun.execution_time_ms} ms</p>
                  <p>Score: {activeRun.score}/{activeRun.max_score}</p>
                  <p>Status: {activeRun.status}</p>
                </>
              ) : null}
            </div>
          </main>
        ) : null}

        <aside className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
          <h3 className="font-bold">Navigation</h3>
          <p className="mt-4 text-xs uppercase tracking-[0.2em] text-cyan-300">Part A - MCQ</p>
          <div className="mt-2 grid grid-cols-5 gap-2">
            {mcqQuestions.map((question) => {
              const index = questions.findIndex((item) => item.id === question.id);
              return (
                <button key={question.id} type="button" onClick={() => setCurrentIndex(index)} className={`h-10 rounded-lg text-sm font-semibold ${currentIndex === index ? "bg-blue-600" : answers[question.id] ? "bg-emerald-600" : marked[question.id] ? "bg-amber-500 text-slate-950" : "bg-slate-800"}`}>
                  {index + 1}
                </button>
              );
            })}
          </div>
          <p className="mt-5 text-xs uppercase tracking-[0.2em] text-violet-300">Part B - SQL Coding</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {codingQuestions.map((question) => {
              const index = questions.findIndex((item) => item.id === question.id);
              return (
                <button key={question.id} type="button" onClick={() => setCurrentIndex(index)} className={`h-10 rounded-lg text-sm font-semibold ${currentIndex === index ? "bg-blue-600" : answers[question.id] ? "bg-emerald-600" : marked[question.id] ? "bg-amber-500 text-slate-950" : "bg-slate-800"}`}>
                  {index + 1}
                </button>
              );
            })}
          </div>
          <button type="button" onClick={() => setMarked((current) => ({ ...current, [currentQuestion.id]: !current[currentQuestion.id] }))} className="mt-5 w-full rounded-xl border border-slate-600 px-4 py-3 font-semibold">
            Mark for Review
          </button>
        </aside>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))} className="rounded-xl border border-slate-600 px-6 py-3 font-semibold">Previous</button>
        <div className="flex gap-3">
          <button type="button" onClick={() => setCurrentIndex((index) => Math.min(questions.length - 1, index + 1))} className="rounded-xl bg-blue-600 px-6 py-3 font-semibold">Next</button>
          <button type="button" onClick={() => submitTest("manual")} className="rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950">Submit Test</button>
        </div>
      </div>
    </div>
  );
}
