function ListSection({ items }) {
  if (!items.length) {
    return <p className="text-slate-300">Not specified.</p>;
  }

  return (
    <ol className="list-decimal space-y-2 pl-5 text-slate-200">
      {items.map((item, index) => (
        <li key={`${item}-${index}`}>{item}</li>
      ))}
    </ol>
  );
}

function TextSection({ children }) {
  return <p className="whitespace-pre-wrap leading-7 text-slate-200">{children}</p>;
}

export default function ReportPreview({ report }) {
  return (
    <section
      className="rounded-2xl bg-slate-900 p-8 text-white print:bg-white print:text-slate-950"
    >
      <div className="border-b border-slate-700 pb-6 print:border-slate-300">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300 print:text-slate-600">
          Professional Lab Report
        </p>
        <h3 className="mt-3 text-3xl font-bold">{report.experimentName}</h3>
      </div>

      <div className="mt-8 space-y-7">
        <article>
          <h4 className="text-xl font-bold">Aim</h4>
          <TextSection>{report.aim}</TextSection>
        </article>

        <article>
          <h4 className="text-xl font-bold">Theory</h4>
          <TextSection>{report.theory}</TextSection>
        </article>

        <article>
          <h4 className="text-xl font-bold">Equipment</h4>
          <ListSection items={report.equipment} />
        </article>

        <article>
          <h4 className="text-xl font-bold">Procedure</h4>
          <ListSection items={report.procedure} />
        </article>

        <article>
          <h4 className="text-xl font-bold">Student Observation</h4>
          <TextSection>{report.observation}</TextSection>
        </article>

        <article>
          <h4 className="text-xl font-bold">Result</h4>
          <TextSection>{report.result}</TextSection>
        </article>

        <article>
          <h4 className="text-xl font-bold">Conclusion</h4>
          <TextSection>{report.conclusion}</TextSection>
        </article>

        <article>
          <h4 className="text-xl font-bold">AI Suggestions</h4>
          <ListSection items={report.aiSuggestions} />
        </article>

        <div className="pt-10">
          <div className="ml-auto max-w-xs border-t border-slate-500 pt-3 text-center print:border-slate-500">
            <p className="font-semibold">Faculty Signature</p>
          </div>
        </div>
      </div>
    </section>
  );
}
