import { useState } from "react";
import StageTopics from "./StageTopics";

export default function RoadmapStage({ stage, number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-slate-900 rounded-2xl p-6">
      <button
        className="w-full text-left"
        onClick={() => setExpanded(!expanded)}
      >
        <p className="text-slate-400">
          {expanded ? "▼" : "▶"} Stage {number}
        </p>
        <h2 className="text-2xl font-bold mt-2">{stage.title}</h2>
      </button>

      {expanded && (
        <div className="border-t border-slate-700 mt-5 pt-5 space-y-5">
          <div>
            <h3 className="font-semibold">Duration</h3>
            <p className="text-slate-400 mt-2">{stage.duration}</p>
          </div>

          <div>
            <h3 className="font-semibold">Topics</h3>
            <div className="mt-2">
              <StageTopics topics={stage.topics || []} />
            </div>
          </div>

          <div>
            <h3 className="font-semibold">Project</h3>
            <p className="text-slate-400 mt-2">{stage.project}</p>
          </div>

          <button className="bg-blue-600 px-6 py-3 rounded-xl">
            Start Learning
          </button>
        </div>
      )}
    </div>
  );
}
