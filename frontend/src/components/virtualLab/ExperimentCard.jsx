import { useNavigate } from "react-router-dom";
import Button from "../ui/Button";
import Card from "../ui/Card";

export default function ExperimentCard({
  title,
  duration,
  level,
  department,
  experimentId,
  isAvailable = true,
  simulationType = "",
}) {
  const navigate = useNavigate();

  return (
    <Card className="p-6">
      <h2 className="text-xl font-bold text-white">{title}</h2>
      <p className="mt-2 text-gray-400">Duration: {duration}</p>
      <p className="mt-1 text-gray-300">{level}</p>
      <p className="mt-3 text-xs uppercase tracking-[0.2em] text-cyan-300">
        {isAvailable ? simulationType || "live lab" : "Coming Soon"}
      </p>
      <Button
        onClick={() => {
          if (isAvailable) {
            navigate(`/virtual-lab/experiment/${department}/${experimentId}`);
          }
        }}
        disabled={!isAvailable}
        className="mt-6 w-full"
      >
        {isAvailable ? "Start Experiment" : "Coming Soon"}
      </Button>
    </Card>
  );
}
