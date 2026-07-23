import RoadmapCard from "./RoadmapCard";
import QuizCard from "./QuizCard";

export default function LearningDashboard() {
  return (
    <div className="space-y-8">

      {/* Continue Learning */}
      <div>
        <h2 className="text-2xl font-bold mb-4">
          Continue Learning
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="bg-slate-900 rounded-2xl p-6">
            <h3 className="text-lg font-semibold">
              Python Programming
            </h3>

            <div className="w-full bg-slate-700 rounded-full h-3 mt-4">
              <div
                className="bg-blue-500 h-3 rounded-full"
                style={{ width: "70%" }}
              />
            </div>

            <p className="mt-3 text-slate-400">
              70% Complete
            </p>
          </div>

          <div className="bg-slate-900 rounded-2xl p-6">
            <h3 className="text-lg font-semibold">
              Machine Learning
            </h3>

            <div className="w-full bg-slate-700 rounded-full h-3 mt-4">
              <div
                className="bg-green-500 h-3 rounded-full"
                style={{ width: "35%" }}
              />
            </div>

            <p className="mt-3 text-slate-400">
              35% Complete
            </p>
          </div>

          <div className="bg-slate-900 rounded-2xl p-6">
            <h3 className="text-lg font-semibold">
              Data Structures
            </h3>

            <div className="w-full bg-slate-700 rounded-full h-3 mt-4">
              <div
                className="bg-purple-500 h-3 rounded-full"
                style={{ width: "15%" }}
              />
            </div>

            <p className="mt-3 text-slate-400">
              15% Complete
            </p>
          </div>

        </div>
      </div>

      {/* Daily Goal */}
      <div className="bg-slate-900 rounded-2xl p-6">

        <h2 className="text-2xl font-bold">
          Today's Goal
        </h2>

        <p className="text-slate-400 mt-2">
          Study for 2 Hours
        </p>

        <div className="w-full bg-slate-700 rounded-full h-4 mt-5">

          <div
            className="bg-yellow-500 h-4 rounded-full"
            style={{ width: "40%" }}
          />

        </div>

        <p className="mt-3 text-slate-400">
          48 Minutes Completed
        </p>

      </div>

      <RoadmapCard />

      <QuizCard />

    </div>
  );
}
