export default function RoadmapProgress({ completed, total }) {
  const percent = total ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="bg-slate-900 rounded-2xl p-6">
      <h2 className="text-xl font-bold">Overall Progress</h2>

      <div className="w-full bg-slate-700 h-4 rounded-full mt-4">
        <div
          className="bg-green-500 h-4 rounded-full"
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="mt-3">{percent}%</p>
    </div>
  );
}
