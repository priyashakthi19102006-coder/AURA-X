import { useEffect, useMemo, useState } from "react";
import {
  createInstructorExperiment,
  deleteInstructorExperiment,
  getInstructorExperiments,
  getInstructorReports,
  updateInstructorExperiment,
} from "../../services/virtualLabAI";
import {
  allVirtualLabExperiments,
  virtualLabDepartments,
} from "../../data/virtualLab/virtualLabCatalog";

const EMPTY_FORM = {
  id: null,
  title: "",
  slug: "",
  department: "robotics",
  difficulty: "Beginner",
  duration: "30 mins",
  objective: "",
  theory: "",
  equipment: "[]",
  procedure: "[]",
  expected_output: "",
  video_url: "",
  wiring_diagram_url: "",
  quiz: "[]",
  viva: "[]",
  simulation: "{}",
};

function buildSeedExperiments() {
  return allVirtualLabExperiments.map((experiment) => ({
    ...experiment,
    difficulty: experiment.level,
  }));
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function prettyJson(value) {
  return JSON.stringify(value || [], null, 2);
}

function toForm(experimentRecord) {
  const experiment = experimentRecord.experiment || experimentRecord;

  return {
    id: experimentRecord.id || null,
    title: experiment.title || "",
    slug: experimentRecord.slug || experiment.id || "",
    department: experiment.department || experimentRecord.department || "robotics",
    difficulty: experiment.level || experimentRecord.difficulty || "Beginner",
    duration: experiment.duration || experimentRecord.duration || "30 mins",
    objective: experiment.objective || "",
    theory: experiment.theory || "",
    equipment: prettyJson(experiment.equipment || []),
    procedure: prettyJson(experiment.procedure || []),
    expected_output: experiment.expectedOutput || "",
    video_url: experiment.video?.src || experiment.videoUrl || "",
    wiring_diagram_url: experiment.wiringDiagram?.src || "",
    quiz: prettyJson(experiment.quiz || []),
    viva: prettyJson(experiment.viva || []),
    simulation: JSON.stringify(experiment.simulation || {}, null, 2),
  };
}

export default function InstructorDashboard() {
  const seedExperiments = useMemo(() => buildSeedExperiments(), []);
  const departmentOptions = useMemo(
    () => virtualLabDepartments.map((department) => department.id),
    []
  );
  const [managedExperiments, setManagedExperiments] = useState([]);
  const [reports, setReports] = useState({
    quiz_attempts: [],
    viva_attempts: [],
  });
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadDashboard() {
    setLoading(true);
    setStatus("");

    try {
      const [experimentsResponse, reportsResponse] = await Promise.all([
        getInstructorExperiments(),
        getInstructorReports(),
      ]);

      setManagedExperiments(experimentsResponse.experiments || []);
      setReports({
        quiz_attempts: reportsResponse.quiz_attempts || [],
        viva_attempts: reportsResponse.viva_attempts || [],
      });
    } catch {
      setStatus("Unable to load instructor dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  function updateField(field, value) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
      slug:
        field === "title" && !currentForm.id
          ? slugify(value)
          : currentForm.slug,
    }));
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setStatus("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setStatus("");

    try {
      if (form.id) {
        await updateInstructorExperiment(form.id, form);
        setStatus("Experiment updated.");
      } else {
        await createInstructorExperiment(form);
        setStatus("Experiment added.");
      }

      resetForm();
      await loadDashboard();
    } catch (error) {
      setStatus(error.response?.data?.error || "Unable to save experiment.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(experimentId) {
    setLoading(true);
    setStatus("");

    try {
      await deleteInstructorExperiment(experimentId);
      setStatus("Experiment deleted.");
      await loadDashboard();
    } catch {
      setStatus("Unable to delete experiment.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 p-8 text-white">
      <div className="mx-auto max-w-7xl">
        <header className="border-b border-slate-700 pb-6">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
            Virtual Lab
          </p>
          <h1 className="mt-3 text-4xl font-bold">Instructor Dashboard</h1>
          <p className="mt-2 text-slate-300">
            Manage experiments, uploaded learning material, assessments, and student activity.
          </p>
        </header>

        {status ? (
          <p className="mt-6 rounded-xl bg-slate-800 px-4 py-3 text-slate-200">
            {status}
          </p>
        ) : null}

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl bg-slate-800 p-6"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <h2 className="text-2xl font-bold">
                {form.id ? "Edit Experiment" : "Add Experiment"}
              </h2>
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
              >
                Clear
              </button>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Field label="Title" value={form.title} onChange={(value) => updateField("title", value)} />
              <Field label="Slug" value={form.slug} onChange={(value) => updateField("slug", value)} />
              <SelectField label="Department" value={form.department} onChange={(value) => updateField("department", value)} options={departmentOptions} />
              <SelectField label="Difficulty" value={form.difficulty} onChange={(value) => updateField("difficulty", value)} options={["Beginner", "Intermediate", "Advanced"]} />
              <Field label="Duration" value={form.duration} onChange={(value) => updateField("duration", value)} />
              <Field label="Expected Output" value={form.expected_output} onChange={(value) => updateField("expected_output", value)} />
              <TextArea label="Upload Theory" value={form.theory} onChange={(value) => updateField("theory", value)} />
              <TextArea label="Objective" value={form.objective} onChange={(value) => updateField("objective", value)} />
              <Field label="Upload Video URL or Local Path" value={form.video_url} onChange={(value) => updateField("video_url", value)} />
              <Field label="Upload Wiring Diagram URL or Local Path" value={form.wiring_diagram_url} onChange={(value) => updateField("wiring_diagram_url", value)} />
              <TextArea label="Equipment JSON" value={form.equipment} onChange={(value) => updateField("equipment", value)} />
              <TextArea label="Procedure JSON" value={form.procedure} onChange={(value) => updateField("procedure", value)} />
              <TextArea label="Upload Quiz JSON" value={form.quiz} onChange={(value) => updateField("quiz", value)} />
              <TextArea label="Upload Viva Questions JSON" value={form.viva} onChange={(value) => updateField("viva", value)} />
              <TextArea label="Upload Simulation JSON" value={form.simulation} onChange={(value) => updateField("simulation", value)} full />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-slate-600"
            >
              {form.id ? "Update Experiment" : "Add Experiment"}
            </button>
          </form>

          <section className="space-y-6">
            <div className="rounded-3xl bg-slate-800 p-6">
              <h2 className="text-2xl font-bold">Existing Experiment Data</h2>
              <div className="mt-4 max-h-[360px] space-y-3 overflow-auto pr-2">
                {seedExperiments.map((experiment) => (
                  <button
                    key={`${experiment.department}-${experiment.id}`}
                    type="button"
                    onClick={() => setForm(toForm(experiment))}
                    className="block w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-left transition hover:border-cyan-400"
                  >
                    <span className="font-semibold">{experiment.title}</span>
                    <span className="mt-1 block text-sm text-slate-400">
                      {experiment.department} - {experiment.duration}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-slate-800 p-6">
              <h2 className="text-2xl font-bold">Instructor Experiments</h2>
              <div className="mt-4 space-y-3">
                {managedExperiments.length ? (
                  managedExperiments.map((record) => (
                    <div
                      key={record.id}
                      className="rounded-xl border border-slate-700 bg-slate-900 p-4"
                    >
                      <p className="font-semibold">{record.title}</p>
                      <p className="mt-1 text-sm text-slate-400">
                        {record.department} - {record.difficulty} - {record.duration}
                      </p>
                      <div className="mt-4 flex gap-3">
                        <button
                          type="button"
                          onClick={() => setForm(toForm(record))}
                          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold transition hover:bg-blue-500"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(record.id)}
                          className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold transition hover:bg-rose-500"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-300">No instructor experiments added yet.</p>
                )}
              </div>
            </div>
          </section>
        </div>

        <section className="mt-8 rounded-3xl bg-slate-800 p-6">
          <h2 className="text-2xl font-bold">Student Reports</h2>
          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            <ReportList
              title="Quiz Attempts"
              empty="No quiz reports yet."
              items={reports.quiz_attempts.map((item) => ({
                id: `${item.experiment_id}-${item.attempted_at}`,
                title: item.experiment_title,
                meta: `${item.score}/${item.total_questions} - ${item.percentage}% - ${item.attempted_at}`,
              }))}
            />
            <ReportList
              title="Viva Attempts"
              empty="No viva reports yet."
              items={reports.viva_attempts.map((item) => ({
                id: `${item.question}-${item.timestamp}`,
                title: item.question,
                meta: `Score ${Number(item.score).toFixed(1)}/10 - ${item.timestamp}`,
              }))}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-200">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-xl border border-slate-600 bg-slate-900 p-3 text-slate-100 outline-none transition focus:border-cyan-400"
      />
    </label>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-200">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-xl border border-slate-600 bg-slate-900 p-3 text-slate-100 outline-none transition focus:border-cyan-400"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function TextArea({ label, value, onChange, full = false }) {
  return (
    <label className={`block ${full ? "md:col-span-2" : ""}`}>
      <span className="text-sm font-semibold text-slate-200">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={5}
        className="mt-2 w-full rounded-xl border border-slate-600 bg-slate-900 p-3 text-slate-100 outline-none transition focus:border-cyan-400"
      />
    </label>
  );
}

function ReportList({ title, empty, items }) {
  return (
    <div className="rounded-2xl bg-slate-900 p-5">
      <h3 className="text-xl font-bold">{title}</h3>
      <div className="mt-4 space-y-3">
        {items.length ? (
          items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            >
              <p className="font-semibold">{item.title}</p>
              <p className="mt-1 text-sm text-slate-400">{item.meta}</p>
            </div>
          ))
        ) : (
          <p className="text-slate-300">{empty}</p>
        )}
      </div>
    </div>
  );
}
