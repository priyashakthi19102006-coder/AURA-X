import { useState } from "react";
import API from "../../services/api";
import Button from "../ui/Button";
import Card from "../ui/Card";
import RoadmapTimeline from "./RoadmapTimeline";

export default function RoadmapCard() {
  const [goal, setGoal] = useState("");
  const [level, setLevel] = useState("Beginner");
  const [studyTime, setStudyTime] = useState("");
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);

  async function generateRoadmap() {
    if (!goal || !studyTime) return;

    setLoading(true);

    try {
      const res = await API.post("/roadmap/generate", {
        goal,
        level,
        study_time: studyTime,
      });

      setRoadmap(res.data.roadmap);
    } catch {
      alert("Unable to generate roadmap.");
    }

    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-4 p-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-300">
            AI Planner
          </p>
          <h2 className="mt-2 text-2xl font-bold">Learning Roadmap</h2>
        </div>

        <input
          className="w-full rounded-xl border border-white/10 bg-slate-800/90 p-3 text-white outline-none transition focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/15"
          placeholder="Enter your career goal..."
          value={goal}
          onChange={(event) => setGoal(event.target.value)}
        />

        <select
          className="w-full rounded-xl border border-white/10 bg-slate-800/90 p-3 text-white outline-none transition focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/15"
          value={level}
          onChange={(event) => setLevel(event.target.value)}
        >
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>

        <input
          className="w-full rounded-xl border border-white/10 bg-slate-800/90 p-3 text-white outline-none transition focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/15"
          placeholder="Study time (for example, 10 hours per week)"
          value={studyTime}
          onChange={(event) => setStudyTime(event.target.value)}
        />

        <Button
          onClick={generateRoadmap}
          disabled={loading}
        >
          {loading ? "Generating Roadmap..." : "Generate Roadmap"}
        </Button>
      </Card>

      {roadmap && <RoadmapTimeline roadmap={roadmap} />}
    </div>
  );
}
