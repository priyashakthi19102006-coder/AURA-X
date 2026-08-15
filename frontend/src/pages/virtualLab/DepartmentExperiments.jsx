import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ExperimentCard from "../../components/virtualLab/ExperimentCard";
import SearchBar from "../../components/virtualLab/SearchBar";
import { getDepartment } from "../../data/virtualLab/virtualLabCatalog";

const levelLabels = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export default function DepartmentExperiments() {
  const { department: departmentId } = useParams();
  const navigate = useNavigate();
  const department = getDepartment(departmentId);
  const [query, setQuery] = useState("");

  const filteredGroups = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const groups = department?.experimentGroups || {};

    return Object.entries(groups).map(([level, experiments]) => ({
      level,
      experiments: normalizedQuery
        ? experiments.filter((experiment) =>
            [experiment.title, experiment.objective, experiment.level]
              .join(" ")
              .toLowerCase()
              .includes(normalizedQuery)
          )
        : experiments,
    }));
  }, [department, query]);

  if (!department) {
    return (
      <div className="min-h-screen bg-slate-900 p-8 text-white">
        <div className="mx-auto max-w-5xl rounded-2xl bg-slate-800 p-8">
          <h1 className="text-3xl font-bold">Department not found</h1>
          <p className="mt-3 text-slate-300">
            This Virtual Lab department is not available in the catalog.
          </p>
          <button
            type="button"
            onClick={() => navigate("/virtual-lab")}
            className="mt-6 rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950"
          >
            Back to Virtual Lab
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 p-8 text-white">
      <div className="mx-auto max-w-7xl">
        <header className="border-b border-slate-700 pb-6">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
            AURA X Virtual Lab
          </p>
          <h1 className="mt-3 text-5xl font-bold">{department.title}</h1>
          <p className="mt-3 max-w-3xl text-slate-300">
            {department.description}
          </p>
          <p className="mt-4 text-sm font-semibold text-slate-200">
            {department.experiments} structured experiments
          </p>
        </header>

        <div className="mt-8">
          <SearchBar
            placeholder={`Search ${department.title} experiments...`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        {filteredGroups.map(({ level, experiments }) => (
          <section key={level} className="mt-12">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-3xl font-bold">{levelLabels[level] || level}</h2>
              <span className="text-sm text-slate-400">
                {experiments.length} experiments
              </span>
            </div>
            {experiments.length ? (
              <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {experiments.map((experiment) => (
                  <ExperimentCard
                    key={experiment.id}
                    title={experiment.title}
                    duration={experiment.duration}
                    level={experiment.level}
                    department={department.id}
                    experimentId={experiment.id}
                    isAvailable={experiment.isAvailable}
                    simulationType={experiment.simulationType}
                  />
                ))}
              </div>
            ) : (
              <p className="mt-6 rounded-xl bg-slate-800 p-5 text-slate-300">
                No experiments match the current search.
              </p>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
