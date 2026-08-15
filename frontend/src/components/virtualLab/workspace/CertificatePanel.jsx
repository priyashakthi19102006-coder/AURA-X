import { useEffect, useMemo, useState } from "react";
import API from "../../../services/api";

function formatDepartment(department) {
  if (!department) {
    return "Virtual Lab";
  }

  return department
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getStoredStudentName() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return user?.name || "";
  } catch {
    return "";
  }
}

function getHistoryKey(experiment) {
  return `virtual-lab-certificate-history:${experiment?.id || "experiment"}`;
}

function formatDisplayDate(value) {
  if (!value) return "";
  const [year, month, day] = String(value).slice(0, 10).split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function QRCode({ value }) {
  const cells = 21;
  const markers = [
    [0, 0],
    [14, 0],
    [0, 14],
  ];

  function isMarker(row, column) {
    return markers.some(([startColumn, startRow]) => {
      const inside =
        row >= startRow &&
        row < startRow + 7 &&
        column >= startColumn &&
        column < startColumn + 7;
      const border =
        row === startRow ||
        row === startRow + 6 ||
        column === startColumn ||
        column === startColumn + 6;
      const center =
        row >= startRow + 2 &&
        row <= startRow + 4 &&
        column >= startColumn + 2 &&
        column <= startColumn + 4;

      return inside && (border || center);
    });
  }

  function isDark(row, column) {
    if (isMarker(row, column)) {
      return true;
    }

    const charCode = value.charCodeAt((row * cells + column) % value.length) || 0;
    return (charCode + row * 7 + column * 11) % 5 < 2;
  }

  return (
    <div
      className="grid h-32 w-32 shrink-0 gap-px bg-white p-2"
      style={{ gridTemplateColumns: `repeat(${cells}, minmax(0, 1fr))` }}
      aria-label={`QR code for ${value}`}
    >
      {Array.from({ length: cells * cells }).map((_, index) => {
        const row = Math.floor(index / cells);
        const column = index % cells;

        return (
          <span
            key={`${row}-${column}`}
            className={isDark(row, column) ? "bg-slate-950" : "bg-white"}
          />
        );
      })}
    </div>
  );
}

function buildPrintableCertificate(certificate) {
  return `
    <!doctype html>
    <html>
      <head>
        <title>${escapeHtml(certificate.certificateId)}</title>
        <style>
          body {
            color: #0f172a;
            font-family: Georgia, serif;
            margin: 40px;
          }
          .certificate {
            border: 8px double #0f172a;
            min-height: 680px;
            padding: 56px;
            text-align: center;
          }
          h1 {
            font-size: 42px;
            margin-bottom: 12px;
          }
          .student {
            font-size: 36px;
            font-weight: bold;
            margin: 28px 0;
          }
          .details {
            font-family: Arial, sans-serif;
            line-height: 1.8;
            margin-top: 32px;
          }
          .footer {
            display: flex;
            justify-content: space-between;
            margin-top: 80px;
            text-align: left;
          }
          .signature {
            border-top: 1px solid #0f172a;
            min-width: 220px;
            padding-top: 10px;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <section class="certificate">
          <p>AURA X Virtual Lab</p>
          <h1>Certificate of Completion</h1>
          <p>This is proudly presented to</p>
          <div class="student">${escapeHtml(certificate.studentName)}</div>
          <p>for successfully completing</p>
          <h2>${escapeHtml(certificate.experimentName)}</h2>
          <div class="details">
            <p><strong>Department:</strong> ${escapeHtml(certificate.department)}</p>
            <p><strong>Completion Date:</strong> ${escapeHtml(certificate.completionDate)}</p>
            <p><strong>Certificate ID:</strong> ${escapeHtml(certificate.certificateId)}</p>
          </div>
          <div class="footer">
            <div>
              <strong>Verification QR</strong>
              <p>${escapeHtml(certificate.certificateId)}</p>
            </div>
            <div class="signature">Faculty Signature</div>
          </div>
        </section>
      </body>
    </html>
  `;
}

export default function CertificatePanel({ experiment }) {
  const today = new Date().toISOString().slice(0, 10);
  const [studentName, setStudentName] = useState(getStoredStudentName());
  const [completionDate, setCompletionDate] = useState(today);
  const [status, setStatus] = useState("");
  const [eligibility, setEligibility] = useState(null);
  const [loadingEligibility, setLoadingEligibility] = useState(true);
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(getHistoryKey(experiment)) || "[]");
    } catch {
      return [];
    }
  });
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null") || {};
    } catch {
      return {};
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function checkEligibility() {
      if (!experiment) return;
      setLoadingEligibility(true);
      try {
        const response = await API.post("/virtual-lab/dbms/certificate/eligibility", {
          user_id: user.id || 1,
          experiment_id: experiment.id,
          student_name: studentName.trim() || "Student",
        });
        if (active) setEligibility(response.data);
      } catch {
        if (active) setEligibility({ certificate_unlocked: false, reason: "Certificate eligibility could not be verified." });
      } finally {
        if (active) setLoadingEligibility(false);
      }
    }
    checkEligibility();
    return () => {
      active = false;
    };
  }, [experiment, studentName, user.id]);

  const certificate = useMemo(() => {
    const safeStudentName = studentName.trim() || "Student Name";

    return {
      studentName: safeStudentName,
      experimentName:
        experiment?.certificate?.title ||
        experiment?.title ||
        "Virtual Lab Experiment",
      department: formatDepartment(experiment?.department),
      completionDate: eligibility?.issue_date || completionDate,
      score: eligibility?.score,
      verificationUrl: eligibility?.verification_url,
      certificateId: eligibility?.certificate_id || "LOCKED",
    };
  }, [completionDate, eligibility, experiment, studentName]);

  function saveHistory() {
    const nextHistory = [
      {
        ...certificate,
        savedAt: new Date().toISOString(),
      },
      ...history,
    ].slice(0, 5);

    localStorage.setItem(getHistoryKey(experiment), JSON.stringify(nextHistory));
    setHistory(nextHistory);
    setStatus("Certificate saved to history.");
  }

  function printCertificate() {
    window.print();
  }

  function downloadPdf() {
    if (!eligibility?.certificate_unlocked || !eligibility.certificate_id) {
      setStatus("Certificate is locked until the backend verifies a passing final test score.");
      return;
    }
    window.open(`${API.defaults.baseURL}/virtual-lab/dbms/certificate/${eligibility.certificate_id}/pdf`, "_blank", "noopener,noreferrer");
  }

  if (!experiment) {
    return (
      <div className="rounded-2xl bg-slate-800 p-8">
        <h2 className="text-3xl font-bold">Certificate</h2>
        <p className="mt-4 text-slate-300">
          This experiment could not be loaded, so the certificate is unavailable.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-700 pb-6">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
          Certificate
        </p>
        <h2 className="mt-3 text-3xl font-bold">Certificate Generator</h2>
        <p className="mt-2 text-slate-300">
          Backend-verified certificates unlock only after a valid final test score of at least 60%.
        </p>
      </header>

      {loadingEligibility ? (
        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-300">
          Checking certificate eligibility...
        </section>
      ) : !eligibility?.certificate_unlocked ? (
        <section className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-amber-300">Certificate Locked</p>
          <h3 className="mt-3 text-3xl font-bold">CERTIFICATE LOCKED</h3>
          <p className="mt-3 text-slate-200">
            {eligibility?.reason || "Pass the DBMS Final Test with at least 60% to unlock your certificate."}
          </p>
          <div className="mt-5 grid gap-3 text-sm text-slate-100 md:grid-cols-2">
            <p className="rounded-xl bg-slate-950/70 p-4">Current Score: {eligibility?.current_score == null ? "Not completed" : `${eligibility.current_score}%`}</p>
            <p className="rounded-xl bg-slate-950/70 p-4">Required: {eligibility?.required_score || 60}%</p>
          </div>
        </section>
      ) : null}

      <section className="rounded-2xl bg-slate-700/70 p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="text-sm font-semibold text-slate-200">
              Student Name
            </span>
            <input
              value={studentName}
              onChange={(event) => setStudentName(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
              placeholder="Enter student name"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-200">
              Completion Date
            </span>
            <input
              type="date"
              value={completionDate}
              onChange={(event) => setCompletionDate(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
            />
          </label>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={saveHistory}
            disabled={!eligibility?.certificate_unlocked}
            className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            Save History
          </button>
          <button
            type="button"
            onClick={downloadPdf}
            disabled={!eligibility?.certificate_unlocked}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Download PDF
          </button>
          <button
            type="button"
            onClick={printCertificate}
            disabled={!eligibility?.certificate_unlocked}
            className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Print
          </button>
        </div>

        {status ? <p className="mt-4 text-sm text-slate-200">{status}</p> : null}
      </section>

      {eligibility?.certificate_unlocked ? (
      <section className="overflow-hidden rounded-2xl bg-slate-100 p-4 text-slate-950 md:p-8">
        <div className="relative border-[10px] border-double border-[#0f172a] bg-[radial-gradient(circle_at_top_left,#dbeafe,transparent_32%),radial-gradient(circle_at_bottom_right,#ccfbf1,transparent_30%),linear-gradient(135deg,#ffffff,#f8fafc)] p-6 text-center shadow-2xl md:p-10">
          <div className="pointer-events-none absolute inset-4 border-2 border-[#d4af37]" />
          <div className="pointer-events-none absolute inset-7 border border-violet-700/60" />
          <p className="relative text-sm font-bold uppercase tracking-[0.35em] text-[#0f172a]">AURA X Virtual Lab</p>
          <h3 className="relative mt-4 text-4xl font-bold text-[#d4af37] md:text-5xl">Certificate of Completion</h3>
          <p className="relative mt-2 text-sm font-semibold uppercase tracking-[0.25em] text-teal-700">Database Management Systems</p>
          <p className="relative mt-8 text-lg">This certificate is proudly presented to</p>
          <p className="relative mt-4 text-4xl font-bold text-violet-800">{certificate.studentName}</p>
          <p className="relative mt-8 text-lg">for successfully completing</p>
          <h4 className="relative mt-3 text-2xl font-bold text-slate-900">{certificate.experimentName}</h4>

          <div className="relative mx-auto mt-8 grid max-w-3xl gap-4 rounded-2xl bg-white/70 p-5 text-left shadow-inner md:grid-cols-2">
            <p>
              <span className="font-semibold">Department:</span>{" "}
              DBMS
            </p>
            <p>
              <span className="font-semibold">Completion Date:</span>{" "}
              {formatDisplayDate(certificate.completionDate)}
            </p>
            <p>
              <span className="font-semibold">Final Test Score:</span>{" "}
              {certificate.score}%
            </p>
            <p className="md:col-span-2">
              <span className="font-semibold">Certificate ID:</span>{" "}
              {certificate.certificateId}
            </p>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-8 md:flex-row">
            <div className="text-left">
              <QRCode value={certificate.verificationUrl || certificate.certificateId} />
              <p className="mt-2 text-sm font-semibold">Verification QR Code</p>
              <p className="mt-1 text-xs">{certificate.verificationUrl}</p>
            </div>

            <div className="w-64 border-t-2 border-[#d4af37] pt-3 text-center">
              <p className="font-semibold">Faculty / AURA X Virtual Lab</p>
            </div>
          </div>
        </div>
      </section>
      ) : null}

      <section className="rounded-2xl bg-slate-700/70 p-6">
        <h3 className="text-2xl font-bold text-white">Saved History</h3>
        <div className="mt-4 space-y-3">
          {history.length > 0 ? (
            history.map((entry) => (
              <button
                key={entry.savedAt}
                type="button"
                onClick={() => {
                  setStudentName(entry.studentName);
                  setCompletionDate(entry.completionDate);
                }}
                className="block w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-left text-slate-200 transition hover:border-cyan-400"
              >
                {entry.studentName} · {entry.certificateId}
              </button>
            ))
          ) : (
            <p className="text-slate-300">No saved certificates yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
