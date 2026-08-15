function DetailList({ title, items }) {
  if (!items?.length) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6">
      <h3 className="text-xl font-bold">{title}</h3>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-300">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export default function TheoryPanel({ experiment }) {
  if (!experiment) {
    return (
      <div className="rounded-2xl border border-slate-700 bg-slate-900/70 p-8">
        <h2 className="text-3xl font-bold">Theory</h2>
        <p className="mt-4 text-slate-300">This experiment could not be loaded.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-700 pb-6">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
          Theory and Practical Guide
        </p>
        <h2 className="mt-3 text-3xl font-bold">{experiment.title}</h2>
        <p className="mt-3 text-slate-300">{experiment.objective}</p>
      </header>

      <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6">
        <h3 className="text-xl font-bold">Theory</h3>
        <p className="mt-4 leading-7 text-slate-300">{experiment.theory}</p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <DetailList title="Equipment" items={experiment.equipment} />
        <DetailList title="Safety Precautions" items={experiment.safetyPrecautions} />
        <DetailList title="Procedure" items={experiment.procedure} />
        <DetailList title="AI Practical Guide" items={experiment.aiPracticalGuide} />
      </div>

      <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6">
        <h3 className="text-xl font-bold">Expected Output</h3>
        <p className="mt-4 text-slate-300">{experiment.expectedOutput}</p>
      </section>

      <DetailList title="References" items={experiment.references} />
    </div>
  );
}
