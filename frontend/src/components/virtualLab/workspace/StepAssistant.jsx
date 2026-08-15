import Button from "../../ui/Button";
import Card from "../../ui/Card";

export default function StepAssistant({
  step,
  experiment,
  onExplainStep,
  onShowDiagram,
  onWatchVideo,
}) {
  return (
    <Card className="mt-8 p-6">
      <h2 className="text-2xl font-bold">AURA X Assistant</h2>

      <p className="mt-3 text-slate-300">Need help with this step?</p>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Button
          onClick={() => onExplainStep?.(step)}
        >
          Explain Step
        </Button>

        <Button
          variant="secondary"
          onClick={() => onShowDiagram?.()}
        >
          Show Diagram
        </Button>

        <Button
          variant="success"
          onClick={() => onWatchVideo?.()}
        >
          Watch Video
        </Button>
      </div>
    </Card>
  );
}
