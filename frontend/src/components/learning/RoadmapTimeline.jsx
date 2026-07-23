import RoadmapProgress from "./RoadmapProgress";
import RoadmapStage from "./RoadmapStage";

export default function RoadmapTimeline({ roadmap }) {
  const stages = roadmap.stages || [];

  return (
    <div className="space-y-6">
      <RoadmapProgress completed={0} total={stages.length} />

      <div className="bg-slate-900 rounded-2xl p-6">
        <h1 className="text-3xl font-bold">🎯 {roadmap.goal}</h1>

        <p className="text-slate-400 mt-2">
          Estimated Duration: {roadmap.estimated_duration}
        </p>
      </div>

      {stages.map((stage, index) => (
        <RoadmapStage key={index} stage={stage} number={index + 1} />
      ))}
    </div>
  );
}
