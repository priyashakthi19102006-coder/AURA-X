import Button from "../ui/Button";
import Card from "../ui/Card";

export default function DepartmentCard({
  icon,
  title,
  description,
  experiments,
  buttonColor = "bg-blue-600",
  onClick,
}) {
  return (
    <Card className="group p-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-cyan-300/10 text-lg font-bold text-cyan-200 ring-1 ring-cyan-300/20 transition duration-300 group-hover:scale-105">
        {icon}
      </div>

      <h2 className="mt-4 text-2xl font-bold text-white">{title}</h2>
      <p className="mt-2 text-gray-400">{description}</p>
      <p className="mt-4 text-sm font-semibold uppercase tracking-[0.15em] text-cyan-300">
        {experiments} Experiments
      </p>

      <Button
        onClick={onClick}
        className={`mt-6 w-full justify-center ${buttonColor.includes("emerald") ? "" : ""}`}
      >
        Open Department
      </Button>
    </Card>
  );
}
