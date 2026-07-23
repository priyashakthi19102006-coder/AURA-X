import LearningDashboard from "../components/learning/LearningDashboard";
import CodingPlayground from "../components/learning/CodingPlayground";

function LearningHub() {
  return (
    <div className="space-y-8">
      <LearningDashboard />
      <CodingPlayground />
    </div>
  );
}

export default LearningHub;
