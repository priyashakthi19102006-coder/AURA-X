import Card from "../ui/Card";
import ProgressBar from "../ui/ProgressBar";
import RoadmapCard from "./RoadmapCard";
import QuizCard from "./QuizCard";

const learningTracks = [
  { title: "Python Programming", progress: 70, tone: "text-blue-300", badge: "PY" },
  { title: "Machine Learning", progress: 35, tone: "text-emerald-300", badge: "ML" },
  { title: "Data Structures", progress: 15, tone: "text-violet-300", badge: "DS" },
];

export default function LearningDashboard() {
  return (
    <div className="space-y-8">
      <section>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-300">
              Learning Hub
            </p>
            <h2 className="mt-2 text-3xl font-bold">Continue Learning</h2>
          </div>
          <p className="max-w-xl text-sm text-slate-400">
            Follow your AI-guided study path and keep every module moving.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {learningTracks.map((track) => (
            <Card key={track.title} className="group p-6">
              <div className="flex items-center justify-between gap-4">
                <span className={`grid h-12 w-12 place-items-center rounded-xl bg-white/[0.06] text-sm font-black ${track.tone}`}>
                  {track.badge}
                </span>
                <span className="rounded-full bg-cyan-300/10 px-3 py-1 text-sm font-bold text-cyan-200">
                  {track.progress}%
                </span>
              </div>
              <h3 className="mt-5 text-lg font-semibold">{track.title}</h3>
              <ProgressBar value={track.progress} className="mt-4" />
              <p className="mt-3 text-slate-400">{track.progress}% Complete</p>
            </Card>
          ))}
        </div>
      </section>

      <Card className="p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold">Today's Goal</h2>
            <p className="mt-2 text-slate-400">Study for 2 Hours</p>
          </div>
          <div className="w-full md:max-w-xl">
            <ProgressBar value={40} />
            <p className="mt-3 text-slate-400">48 Minutes Completed</p>
          </div>
        </div>
      </Card>

      <RoadmapCard />
      <QuizCard />
    </div>
  );
}
