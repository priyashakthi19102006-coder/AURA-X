function ResumeAnalysis({ analysis }) {

  if (!analysis) return null;

  let data;

  try {
    data = JSON.parse(analysis);
  } catch {
    return (
      <div className="mt-10 bg-slate-900 p-8 rounded-3xl">
        <pre>{analysis}</pre>
      </div>
    );
  }

  return (
    <div className="mt-10 space-y-8">

      {/* ATS Score */}

      <div className="bg-slate-900 rounded-3xl p-8 text-center">

        <h2 className="text-3xl font-bold text-violet-400">
          ATS Score
        </h2>

        <p className="text-7xl font-bold mt-6 text-green-400">
          {data.ats_score}/100
        </p>

      </div>

      {/* Strengths */}

      <Section
        title="✅ Strengths"
        items={data.strengths}
        color="text-green-400"
      />

      {/* Weaknesses */}

      <Section
        title="⚠ Weaknesses"
        items={data.weaknesses}
        color="text-yellow-400"
      />

      {/* Missing Skills */}

      <Section
        title="📚 Missing Skills"
        items={data.missing_skills}
        color="text-red-400"
      />

      {/* Suggestions */}

      <Section
        title="💡 Suggestions"
        items={data.suggestions}
        color="text-blue-400"
      />

    </div>
  );

}

function Section({ title, items, color }) {

  return (

    <div className="bg-slate-900 rounded-3xl p-8">

      <h2 className={`text-2xl font-bold mb-5 ${color}`}>
        {title}
      </h2>

      <ul className="space-y-3">

        {items.map((item, index) => (

          <li key={index}>
            • {item}
          </li>

        ))}

      </ul>

    </div>

  );

}

export default ResumeAnalysis;