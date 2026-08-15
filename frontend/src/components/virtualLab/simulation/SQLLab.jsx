import { useMemo, useState } from "react";
import Editor from "@monaco-editor/react";
import { askExperimentAI } from "../../../services/aiService";
import API from "../../../services/api";
import {
  createSqlSession,
  evaluateSqlResult,
  executeSql,
} from "../../../utils/sqlLabEngine";

function columnName(column) {
  return column.name || column;
}

function ResultTable({ result }) {
  if (!result) {
    return (
      <p className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-slate-400">
        Query results will appear here after execution.
      </p>
    );
  }

  return (
    <div className="overflow-auto rounded-xl border border-slate-700">
      <table className="w-full min-w-[520px] border-collapse text-sm">
        <thead className="bg-slate-950 text-slate-200">
          <tr>
            {result.columns.map((column) => (
              <th key={column} className="border-b border-slate-700 px-4 py-3 text-left">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rows.map((row, index) => (
            <tr key={index} className="odd:bg-slate-900 even:bg-slate-950/70">
              {result.columns.map((column) => (
                <td key={column} className="border-b border-slate-800 px-4 py-3 text-slate-200">
                  {String(row[column] ?? "NULL")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DatabaseExplorer({ session }) {
  return (
    <aside className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
      <h3 className="font-bold text-white">Database Explorer</h3>
      <div className="mt-4 space-y-4">
        {Object.entries(session.tables).map(([table, definition]) => (
          <div key={table} className="rounded-xl bg-slate-950 p-3">
            <p className="font-semibold text-cyan-300">{definition.viewQuery ? "VIEW" : "TABLE"} {table}</p>
            <ul className="mt-2 space-y-1 text-xs text-slate-300">
              {(definition.columns || []).map((column) => (
                <li key={columnName(column)}>
                  {column.primaryKey ? "PK " : ""}{column.foreignKey ? "FK " : ""}
                  {columnName(column)} {column.type ? `: ${column.type}` : ""}
                </li>
              ))}
            </ul>
            {definition.indexes?.length ? (
              <p className="mt-2 text-xs text-amber-300">Indexes: {definition.indexes.join(", ")}</p>
            ) : null}
          </div>
        ))}
      </div>
    </aside>
  );
}

function configureSqlEditor(monaco) {
  monaco.languages.registerCompletionItemProvider("sql", {
    provideCompletionItems: () => ({
      suggestions: [
        "SELECT", "FROM", "WHERE", "JOIN", "LEFT JOIN", "GROUP BY", "HAVING",
        "ORDER BY", "CREATE VIEW", "CREATE INDEX", "INSERT", "UPDATE", "BEGIN",
        "COMMIT", "ROLLBACK", "COUNT", "AVG", "SUM", "AS", "ON"
      ].map((keyword) => ({
        label: keyword,
        kind: monaco.languages.CompletionItemKind.Keyword,
        insertText: keyword,
      })),
    }),
  });
}

function SqlEditor({ value, onChange, onRun }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
      <Editor
        height="360px"
        defaultLanguage="sql"
        theme="vs-dark"
        value={value}
        beforeMount={configureSqlEditor}
        onChange={(nextValue) => onChange(nextValue || "")}
        onMount={(editor, monaco) => {
          editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, onRun);
        }}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: "on",
          wordWrap: "on",
          tabSize: 2,
          automaticLayout: true,
          scrollBeyondLastLine: false,
          quickSuggestions: true,
        }}
      />
    </div>
  );
}

function SchemaVisualizer({ session }) {
  const relations = Object.entries(session.tables).flatMap(([table, definition]) =>
    (definition.foreignKeys || []).map((key) => `${table}.${key.column} -> ${key.references}`)
  );

  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
      <h3 className="font-bold">Schema / ER View</h3>
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {Object.entries(session.tables).map(([table, definition]) => (
          <div key={table} className="rounded-xl border border-slate-700 bg-slate-950 p-3">
            <p className="font-semibold text-cyan-200">{definition.viewQuery ? "VIEW" : "TABLE"} {table}</p>
            <div className="mt-2 space-y-1 text-xs text-slate-300">
              {(definition.columns || []).map((column) => (
                <p key={columnName(column)}>
                  {columnName(column)} {column.type || ""}
                  {column.primaryKey ? " PK" : ""}{column.foreignKey ? ` FK -> ${column.foreignKey}` : ""}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>
      {relations.length ? (
        <div className="mt-4 rounded-xl bg-slate-950 p-3 text-sm text-slate-300">
          {relations.map((relation) => <p key={relation}>{relation}</p>)}
        </div>
      ) : null}
    </section>
  );
}

function ChallengePanel({ challenge, query, onRunVisible }) {
  if (!challenge) return null;
  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">Challenge Mode</p>
          <h3 className="mt-2 text-xl font-bold">{challenge.problemStatement}</h3>
          <p className="mt-2 text-sm text-slate-300">
            Difficulty: {challenge.difficulty} - Time Limit: {challenge.timeLimit}s - Points: {challenge.points}
          </p>
          <p className="mt-2 text-sm text-slate-400">Expected Output: {challenge.expectedOutput}</p>
        </div>
        <button
          type="button"
          onClick={() => onRunVisible(query)}
          className="rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-slate-950"
        >
          Run Visible Tests
        </button>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Hidden tests are evaluated by the backend submission service and are not sent to the browser.
      </p>
    </section>
  );
}

export default function SQLLab({ experiment }) {
  const config = experiment.simulationConfig;
  const [session, setSession] = useState(() => createSqlSession(config.schema));
  const [query, setQuery] = useState(config.starterSql);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [validation, setValidation] = useState(null);
  const [score, setScore] = useState(null);
  const [aiAnswer, setAiAnswer] = useState("");
  const visibleTestCount = config.challenge?.visibleTests?.length || 0;

  const taskDetails = useMemo(
    () => [
      `Task: ${config.task}`,
      `Expected rows: ${config.expectedResult?.rows ?? "varies"}`,
      `Expected columns: ${(config.expectedResult?.columns || []).join(", ")}`,
    ],
    [config]
  );

  function runQuery(nextQuery = query) {
    setError("");
    setScore(null);
    try {
      const executed = executeSql(session, nextQuery);
      const evaluated = evaluateSqlResult(executed, config, nextQuery);
      setSession({ ...session, tables: { ...session.tables } });
      setResult(executed);
      setValidation(evaluated);
      return { executed, evaluated };
    } catch (runError) {
      setError(runError.message);
      setValidation({ passed: false, errors: [runError.message] });
      return null;
    }
  }

  function resetSession() {
    setSession(createSqlSession(config.schema));
    setQuery(config.starterSql);
    setResult(null);
    setError("");
    setValidation(null);
    setScore(null);
    setAiAnswer("");
  }

  function runVisibleTests(studentQuery) {
    const tests = config.challenge?.visibleTests || [];
    const outcomes = tests.map((test) => {
      try {
        const testResult = executeSql(createSqlSession(config.schema), studentQuery || query);
        const columnsPass = test.expectedColumns.every((column) => testResult.columns.includes(column));
        const rowsPass = testResult.rows.length === test.expectedRows;
        return { name: test.name, passed: columnsPass && rowsPass };
      } catch {
        return { name: test.name, passed: false };
      }
    });
    const passed = outcomes.filter((item) => item.passed).length;
    const total = outcomes.length || 1;
    const correctness = Math.round((passed / total) * 80);
    const performance = result?.executionTimeMs && result.executionTimeMs < 50 ? 15 : 10;
    setScore({
      passed,
      total,
      correctness,
      performance,
      totalScore: correctness + performance,
      status: passed === total ? "Passed visible tests" : "Failed visible tests",
    });
  }

  async function submitChallenge() {
    const run = runQuery();
    if (!run || !config.challenge?.id) return;
    setError("");
    try {
      const response = await API.post("/virtual-lab/challenges/dbms/submit", {
        challenge_id: config.challenge.id,
        query,
      });
      setScore({
        passed: response.data.passed_tests,
        total: response.data.total_tests,
        correctness: response.data.correctness,
        performance: response.data.performance,
        totalScore: response.data.total_score,
        status: response.data.status,
        executionTimeMs: response.data.execution_time_ms,
      });
    } catch (submitError) {
      setError(submitError.response?.data?.error || "Submission failed.");
      setScore(null);
    }
  }

  async function askAuraX() {
    setAiAnswer("Asking AURA X...");
    try {
      const answer = await askExperimentAI(
        "Explain my SQL lab error or result.",
        {
          experiment: experiment.title,
          schema: session.tables,
          task: config.task,
          studentQuery: query,
          error,
          result,
          validation,
        },
        []
      );
      setAiAnswer(answer);
    } catch {
      setAiAnswer(error || validation?.errors?.[0] || "No SQL error is currently available.");
    }
  }

  return (
    <div className="space-y-5">
      <header className="border-b border-slate-700 pb-5">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Isolated DBMS SQL Lab</p>
        <h2 className="mt-2 text-3xl font-bold">{experiment.title}</h2>
        <div className="mt-3 space-y-1 text-sm text-slate-300">
          {taskDetails.map((item) => <p key={item}>{item}</p>)}
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[300px_1fr_280px]">
        <aside className="space-y-5">
          <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
            <h3 className="font-bold">Problem</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <p><span className="text-slate-400">Statement:</span> {config.task}</p>
              <p><span className="text-slate-400">Output:</span> {(config.expectedResult?.columns || []).join(", ")} with {config.expectedResult?.rows} row(s)</p>
              <p><span className="text-slate-400">Constraints:</span> {(config.validation?.mustInclude || []).join(", ")}</p>
              <p><span className="text-slate-400">Hint:</span> Use the explorer and schema view before writing SQL.</p>
            </div>
          </section>
          <ChallengePanel challenge={config.challenge} query={query} onRunVisible={runVisibleTests} />
        </aside>

        <main className="space-y-5">
          <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">SQL Editor</h3>
              <span className="text-xs text-slate-400">Session data is isolated - Ctrl+Enter runs code</span>
            </div>
            <div className="mt-4">
              <SqlEditor value={query} onChange={setQuery} onRun={() => runQuery()} />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={() => runQuery()} className="rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950">Run Code</button>
              <button type="button" onClick={submitChallenge} disabled={!config.challenge} className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50">Submit</button>
              <button type="button" onClick={resetSession} className="rounded-xl border border-slate-600 px-5 py-3 font-semibold text-slate-100">Reset</button>
              <button type="button" onClick={() => setQuery("")} className="rounded-xl border border-slate-600 px-5 py-3 font-semibold text-slate-100">Clear</button>
              <button type="button" onClick={askAuraX} className="rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white">Ask AURA X</button>
            </div>
          </section>

          <SchemaVisualizer session={session} />

          <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Console / Tests</h3>
              {result ? (
                <span className="text-xs text-slate-400">
                  {result.status} - {result.rowCount} row(s) - Execution Time: {result.executionTimeMs} ms
                </span>
              ) : null}
            </div>
            <div className="mt-4"><ResultTable result={result} /></div>
            {error ? <p className="mt-3 rounded-xl bg-red-500/10 p-3 text-sm text-red-200">ERROR: {error}</p> : null}
            {validation ? (
              <div className="mt-3 rounded-xl bg-slate-950 p-3 text-sm text-slate-300">
                <p className="font-mono">&gt; Running query...</p>
                {validation.passed ? <p className="font-semibold text-emerald-300">Validation passed.</p> : validation.errors.map((item) => <p key={item}>ERROR: {item}</p>)}
              </div>
            ) : null}
            {result?.metrics ? (
              <div className="mt-3 grid gap-3 rounded-xl bg-slate-950 p-4 text-sm text-slate-300 md:grid-cols-3">
                <p>Rows Returned: {result.rowCount}</p>
                <p>Index Used: {result.metrics.indexUsed}</p>
                <p>Transaction: {result.metrics.transactionStatus}</p>
              </div>
            ) : null}
            {score ? (
              <div className="mt-3 grid gap-3 rounded-xl bg-slate-950 p-4 text-sm text-slate-300 md:grid-cols-4">
                <p>Tests Passed: {score.passed}/{score.total || visibleTestCount}</p>
                <p>Correctness: {score.correctness}/80</p>
                <p>Performance: {score.performance}/15</p>
                <p>Total: {score.totalScore}/100</p>
                <p>Status: {score.status}</p>
              </div>
            ) : null}
            {aiAnswer ? <p className="mt-3 rounded-xl bg-violet-500/10 p-3 text-sm leading-6 text-violet-100">{aiAnswer}</p> : null}
          </section>
        </main>

        <aside className="space-y-5">
          <DatabaseExplorer session={session} />
          <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
          <h3 className="font-bold">Experiment Task</h3>
          <div className="mt-4 space-y-3 text-sm text-slate-300">
            <p><span className="text-slate-400">Objective:</span> {experiment.objective}</p>
            <p><span className="text-slate-400">Task:</span> {config.task}</p>
            <p><span className="text-slate-400">Constraints:</span> {(config.validation?.mustInclude || []).join(", ")}</p>
            <p><span className="text-slate-400">Expected:</span> {(config.expectedResult?.columns || []).join(", ")} / {config.expectedResult?.rows} row(s)</p>
            <p><span className="text-slate-400">Hint:</span> Use the explorer and schema view before writing SQL.</p>
            <p><span className="text-slate-400">Progress:</span> {validation?.passed ? "Simulation validated" : "Awaiting valid submission"}</p>
          </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
