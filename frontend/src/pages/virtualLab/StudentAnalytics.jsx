import { useEffect, useMemo, useState } from "react";
import { getStudentAnalytics } from "../../services/virtualLabAI";
import { allVirtualLabExperiments } from "../../data/virtualLab/virtualLabCatalog";

function getTotalExperiments() {
  return allVirtualLabExperiments.length;
}

function getStoredUserId() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return user?.id || null;
  } catch {
    return null;
  }
}

function getCertificateCount() {
  let total = 0;

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);

    if (!key?.startsWith("virtual-lab-certificate-history:")) {
      continue;
    }

    try {
      const entries = JSON.parse(localStorage.getItem(key) || "[]");
      total += Array.isArray(entries) ? entries.length : 0;
    } catch {
      total += 0;
    }
  }

  return total;
}

function formatMinutes(minutes) {
  if (minutes < 60) {
    return `${minutes} mins`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
}

function StatCard({ label, value, helper }) {
  return (
    <div className="rounded-2xl bg-slate-800 p-6">
      <p className="text-sm text-slate-400">{label}</p>
      <h2 className="mt-3 text-4xl font-bold text-white">{value}</h2>
      <p className="mt-2 text-sm text-slate-300">{helper}</p>
    </div>
  );
}

function BarChart({ title, items, valueFormatter = (value) => value }) {
  const maxValue = Math.max(...items.map((item) => item.value), 1);

  return (
    <section className="rounded-2xl bg-slate-800 p-6">
      <h2 className="text-2xl font-bold text-white">{title}</h2>
      <div className="mt-6 space-y-4">
        {items.map((item) => (
          <div key={item.label}>
            <div className="flex items-center justify-between text-sm text-slate-300">
              <span>{item.label}</span>
              <span>{valueFormatter(item.value)}</span>
            </div>
            <div className="mt-2 h-3 rounded-full bg-slate-700">
              <div
                className="h-3 rounded-full bg-cyan-400 transition-all duration-500"
                style={{ width: `${Math.round((item.value / maxValue) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function StudentAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [certificateCount, setCertificateCount] = useState(0);
  const [status, setStatus] = useState("Loading analytics...");
  const totalExperiments = useMemo(() => getTotalExperiments(), []);

  useEffect(() => {
    let isActive = true;

    async function loadAnalytics() {
      try {
        const response = await getStudentAnalytics(getStoredUserId());

        if (isActive) {
          setAnalytics(response);
          setCertificateCount(getCertificateCount());
          setStatus("");
        }
      } catch {
        if (isActive) {
          setStatus("Unable to load student analytics.");
        }
      }
    }

    loadAnalytics();

    return () => {
      isActive = false;
    };
  }, []);

  const completedExperiments = analytics?.completed_experiments || 0;
  const progressPercentage =
    totalExperiments === 0
      ? 0
      : Math.min(100, Math.round((completedExperiments / totalExperiments) * 100));
  const timeSpentMinutes = analytics?.time_spent_minutes || 0;
  const weeklyActivity = analytics?.weekly_activity || [];

  const scoreChart = [
    {
      label: "Average Quiz Score",
      value: analytics?.average_quiz_score || 0,
    },
    {
      label: "Average Viva Score",
      value: (analytics?.average_viva_score || 0) * 10,
    },
    {
      label: "Progress Percentage",
      value: progressPercentage,
    },
  ];

  const activityChart =
    weeklyActivity.length > 0
      ? weeklyActivity.map((item) => ({
          label: item.date,
          value: item.count,
        }))
      : [
          {
            label: "No activity yet",
            value: 0,
          },
        ];

  return (
    <div className="min-h-screen bg-slate-900 p-8 text-white">
      <div className="mx-auto max-w-7xl">
        <header className="border-b border-slate-700 pb-6">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
            Virtual Lab
          </p>
          <h1 className="mt-3 text-4xl font-bold">Student Analytics</h1>
          <p className="mt-2 text-slate-300">
            Track lab completion, scores, certificates, time spent, and weekly activity.
          </p>
        </header>

        {status ? (
          <p className="mt-6 rounded-xl bg-slate-800 px-4 py-3 text-slate-200">
            {status}
          </p>
        ) : null}

        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-5">
          <StatCard
            label="Completed Experiments"
            value={completedExperiments}
            helper={`${totalExperiments} available labs`}
          />
          <StatCard
            label="Average Quiz Score"
            value={`${analytics?.average_quiz_score || 0}%`}
            helper={`${analytics?.quiz_attempts || 0} quiz attempts`}
          />
          <StatCard
            label="Average Viva Score"
            value={`${analytics?.average_viva_score || 0}/10`}
            helper={`${analytics?.viva_attempts || 0} viva responses`}
          />
          <StatCard
            label="Certificates Earned"
            value={certificateCount}
            helper="Saved certificate history"
          />
          <StatCard
            label="Time Spent"
            value={formatMinutes(timeSpentMinutes)}
            helper="Estimated from quiz and Viva work"
          />
        </div>

        <section className="mt-8 rounded-2xl bg-slate-800 p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Progress Percentage</h2>
              <p className="mt-1 text-slate-300">
                {completedExperiments} of {totalExperiments} experiments completed.
              </p>
            </div>
            <p className="text-4xl font-bold text-cyan-300">{progressPercentage}%</p>
          </div>
          <div className="mt-5 h-4 rounded-full bg-slate-700">
            <div
              className="h-4 rounded-full bg-emerald-400 transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <BarChart
            title="Performance Charts"
            items={scoreChart}
            valueFormatter={(value) => `${Math.round(value)}%`}
          />
          <BarChart
            title="Weekly Activity"
            items={activityChart}
            valueFormatter={(value) => `${value} activities`}
          />
        </div>
      </div>
    </div>
  );
}
