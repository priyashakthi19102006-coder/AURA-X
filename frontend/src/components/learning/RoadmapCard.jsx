import { useState } from "react";
import API from "../../services/api";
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
      <div className="bg-slate-900 rounded-2xl p-8 shadow-lg space-y-4">
        <h2 className="text-2xl font-bold">Learning Roadmap</h2>

        <input
          className="w-full p-3 rounded-xl bg-slate-800"
          placeholder="Enter your career goal..."
          value={goal}
          onChange={(event) => setGoal(event.target.value)}
        />

        <select
          className="w-full p-3 rounded-xl bg-slate-800"
          value={level}
          onChange={(event) => setLevel(event.target.value)}
        >
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>

        <input
          className="w-full p-3 rounded-xl bg-slate-800"
          placeholder="Study time (for example, 10 hours per week)"
          value={studyTime}
          onChange={(event) => setStudyTime(event.target.value)}
        />

        <button
          onClick={generateRoadmap}
          disabled={loading}
          className="bg-blue-600 px-6 py-3 rounded-xl disabled:bg-slate-700"
        >
          {loading ? "Generating Roadmap..." : "Generate Roadmap"}
        </button>
      </div>

      {roadmap && <RoadmapTimeline roadmap={roadmap} />}
    </div>
  );
}
