import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import HeroBanner from "../components/virtualLab/HeroBanner";
import SearchBar from "../components/virtualLab/SearchBar";
import DepartmentCard from "../components/virtualLab/DepartmentCard";
import ProgressCard from "../components/virtualLab/ProgressCard";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import ProgressBar from "../components/ui/ProgressBar";
import departments from "../data/virtualLab/departments";
import { allVirtualLabExperiments } from "../data/virtualLab/virtualLabCatalog";

export default function VirtualLab() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const filteredDepartments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return departments;
    }

    return departments.filter((department) => {
      const departmentMatches = [
        department.title,
        department.description,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
      const experimentMatches = allVirtualLabExperiments.some(
        (experiment) =>
          experiment.department === department.id &&
          experiment.title.toLowerCase().includes(normalizedQuery)
      );

      return departmentMatches || experimentMatches;
    });
  }, [query]);

  const recommendedExperiments = allVirtualLabExperiments.slice(0, 3);
  const latestExperiments = allVirtualLabExperiments.slice(-3).reverse();
  const totalExperiments = allVirtualLabExperiments.length;

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <Topbar />
        <main className="aura-page aura-surface-grid p-5 pt-8 md:p-10">
          <HeroBanner
            title="AURA X Virtual Lab"
            subtitle="Practice real engineering experiments with AI-powered guidance, simulations, quizzes, viva, reports, and certificates."
          />

          <div className="mt-8">
            <SearchBar
              placeholder="Search departments or experiments..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button variant="success" onClick={() => navigate("/virtual-lab/instructor")}>
              Instructor Dashboard
            </Button>
            <Button variant="secondary" onClick={() => navigate("/virtual-lab/analytics")}>
              Student Analytics
            </Button>
          </div>

          <section className="mt-10">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold">Departments</h2>
                <p className="mt-1 text-slate-400">
                  {departments.length} departments, {totalExperiments} structured experiments.
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredDepartments.map((department) => (
                <DepartmentCard
                  key={department.id}
                  icon={department.icon}
                  title={department.title}
                  description={department.description}
                  experiments={department.experiments}
                  buttonColor={department.buttonColor}
                  onClick={() => navigate(department.path)}
                />
              ))}
            </div>
          </section>

          <section className="mt-12">
            <h2 className="text-3xl font-bold">Continue Practical</h2>
            <Card className="mt-6 p-8">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-300">
                    Active lab
                  </p>
                  <h3 className="mt-2 text-2xl font-bold">{recommendedExperiments[1].title}</h3>
                  <p className="mt-2 text-gray-300">Progress: 72%</p>
                  <ProgressBar value={72} className="mt-5" />
                </div>
                <Button
                  onClick={() =>
                    navigate(
                      `/virtual-lab/experiment/${recommendedExperiments[1].department}/${recommendedExperiments[1].id}`
                    )
                  }
                >
                  Continue Experiment
                </Button>
              </div>
            </Card>
          </section>

          <section className="mt-12">
            <h2 className="text-3xl font-bold">Your Progress</h2>
            <div className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4">
              <ProgressCard title="Completed Labs" value="15" />
              <ProgressCard title="Average Score" value="91%" />
              <ProgressCard title="Certificates" value="6" />
              <ProgressCard title="Hours Practiced" value="48" />
            </div>
          </section>

          <section className="mt-12">
            <h2 className="text-3xl font-bold">Recommended Experiments</h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {recommendedExperiments.map((experiment) => (
                <Card key={experiment.id} className="p-6">
                  <h3 className="text-xl font-bold">{experiment.title}</h3>
                  <p className="mt-2 text-gray-400">
                    {experiment.level} - {experiment.duration}
                  </p>
                  <Button
                    onClick={() =>
                      navigate(`/virtual-lab/experiment/${experiment.department}/${experiment.id}`)
                    }
                    className="mt-5"
                  >
                    Start
                  </Button>
                </Card>
              ))}
            </div>
          </section>

          <section className="mb-16 mt-12">
            <h2 className="text-3xl font-bold">Latest Experiments</h2>
            <div className="mt-6 space-y-4">
              {latestExperiments.map((experiment) => (
                <Card
                  key={experiment.id}
                  className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="font-semibold">{experiment.title}</span>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      navigate(`/virtual-lab/experiment/${experiment.department}/${experiment.id}`)
                    }
                  >
                    Open
                  </Button>
                </Card>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
