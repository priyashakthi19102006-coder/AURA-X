import { useMemo, useState } from "react";
import ReportGenerator from "./ReportGenerator";
import ReportPreview from "./ReportPreview";

function buildSuggestions(experiment) {
  const suggestions = [
    "Compare the observation with the expected output before submission.",
    "Mention any setup issues or deviations from the procedure.",
  ];

  if (experiment?.wiringDiagram || experiment?.wiringDiagrams?.length) {
    suggestions.push("Verify wiring connections using the diagram tab.");
  }

  if (experiment?.procedure?.length) {
    suggestions.push("Ensure every procedure step is reflected in the report.");
  }

  return suggestions;
}

function buildInitialReport(experiment) {
  const experimentName =
    experiment?.reportTemplate?.title ||
    experiment?.title ||
    "Virtual Lab Experiment";
  const expectedOutput = experiment?.expectedOutput || "Expected output observed.";

  return {
    experimentName,
    aim:
      experiment?.objective ||
      `To perform and understand ${experiment?.title || "the experiment"}.`,
    theory: experiment?.theory || "Theory content will be added for this experiment.",
    equipment: Array.isArray(experiment?.equipment) ? experiment.equipment : [],
    procedure: Array.isArray(experiment?.procedure) ? experiment.procedure : [],
    observation: "",
    result: expectedOutput,
    conclusion: `The experiment was completed and the result was verified against: ${expectedOutput}`,
    aiSuggestions: buildSuggestions(experiment),
    generatedAt: new Date().toISOString(),
  };
}

function getHistoryKey(experiment) {
  return `virtual-lab-report-history:${experiment?.id || "experiment"}`;
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderList(items) {
  if (!items.length) {
    return "<p>Not specified.</p>";
  }

  return `<ol>${items
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("")}</ol>`;
}

function buildPrintableReport(report) {
  return `
    <!doctype html>
    <html>
      <head>
        <title>${escapeHtml(report.experimentName)} Lab Report</title>
        <style>
          body {
            color: #0f172a;
            font-family: Arial, sans-serif;
            line-height: 1.6;
            margin: 40px;
          }
          h1 {
            border-bottom: 2px solid #cbd5e1;
            padding-bottom: 16px;
          }
          h2 {
            font-size: 18px;
            margin-top: 28px;
          }
          p {
            white-space: pre-wrap;
          }
          li {
            margin-bottom: 8px;
          }
          .signature {
            border-top: 1px solid #475569;
            margin-left: auto;
            margin-top: 72px;
            max-width: 240px;
            padding-top: 10px;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <p>Professional Lab Report</p>
        <h1>${escapeHtml(report.experimentName)}</h1>
        <h2>Aim</h2>
        <p>${escapeHtml(report.aim)}</p>
        <h2>Theory</h2>
        <p>${escapeHtml(report.theory)}</p>
        <h2>Equipment</h2>
        ${renderList(report.equipment)}
        <h2>Procedure</h2>
        ${renderList(report.procedure)}
        <h2>Student Observation</h2>
        <p>${escapeHtml(report.observation)}</p>
        <h2>Result</h2>
        <p>${escapeHtml(report.result)}</p>
        <h2>Conclusion</h2>
        <p>${escapeHtml(report.conclusion)}</p>
        <h2>AI Suggestions</h2>
        ${renderList(report.aiSuggestions)}
        <div class="signature">Faculty Signature</div>
      </body>
    </html>
  `;
}

export default function ReportPanel({ experiment }) {
  const initialReport = useMemo(() => buildInitialReport(experiment), [experiment]);
  const [report, setReport] = useState(initialReport);
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(getHistoryKey(experiment)) || "[]");
    } catch {
      return [];
    }
  });
  const [status, setStatus] = useState("");

  function updateField(field, value) {
    setReport((currentReport) => ({
      ...currentReport,
      [field]: value,
    }));
  }

  function generateReport() {
    setReport((currentReport) => ({
      ...currentReport,
      generatedAt: new Date().toISOString(),
      aiSuggestions: buildSuggestions(experiment),
    }));
    setStatus("Report generated.");
  }

  function saveHistory() {
    const nextEntry = {
      ...report,
      generatedAt: new Date().toISOString(),
    };
    const nextHistory = [nextEntry, ...history].slice(0, 5);

    localStorage.setItem(getHistoryKey(experiment), JSON.stringify(nextHistory));
    setHistory(nextHistory);
    setStatus("Report saved to history.");
  }

  function exportPdf() {
    const printWindow = window.open("", "_blank", "noopener,noreferrer");

    if (!printWindow) {
      setStatus("Allow popups to export the report as PDF.");
      return;
    }

    printWindow.document.write(buildPrintableReport(report));
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }

  if (!experiment) {
    return (
      <div className="rounded-2xl bg-slate-800 p-8">
        <h2 className="text-3xl font-bold">Lab Report</h2>
        <p className="mt-4 text-slate-300">
          This experiment could not be loaded, so the report is unavailable.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-700 pb-6">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
          Lab Report
        </p>
        <h2 className="mt-3 text-3xl font-bold">{report.experimentName}</h2>
        <p className="mt-2 text-slate-300">
          Generate, review, export, and save a professional lab report.
        </p>
      </header>

      <ReportGenerator
        report={report}
        onFieldChange={updateField}
        onGenerate={generateReport}
        onSaveHistory={saveHistory}
        onExportPdf={exportPdf}
      />

      {status ? (
        <p className="rounded-xl bg-slate-700/70 px-4 py-3 text-sm text-slate-200">
          {status}
        </p>
      ) : null}

      <ReportPreview report={report} />

      <section className="rounded-2xl bg-slate-700/70 p-6">
        <h3 className="text-2xl font-bold text-white">Saved History</h3>
        <div className="mt-4 space-y-3">
          {history.length > 0 ? (
            history.map((entry) => (
              <button
                key={entry.generatedAt}
                type="button"
                onClick={() => setReport(entry)}
                className="block w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-left text-slate-200 transition hover:border-cyan-400"
              >
                {entry.experimentName} ·{" "}
                {new Date(entry.generatedAt).toLocaleString()}
              </button>
            ))
          ) : (
            <p className="text-slate-300">No saved reports yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
