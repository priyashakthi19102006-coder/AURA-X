function Features() {
  const features = [
    {
      icon: "AI",
      title: "AI Assistant",
      desc: "Your intelligent everyday companion.",
    },
    {
      icon: "CV",
      title: "Resume Builder",
      desc: "Create ATS-friendly resumes.",
    },
    {
      icon: "IN",
      title: "Mock Interview",
      desc: "Practice placements with AI.",
    },
    {
      icon: "SP",
      title: "Study Planner",
      desc: "Organize learning efficiently.",
    },
    {
      icon: "HC",
      title: "Health Companion",
      desc: "Track health and wellness.",
    },
    {
      icon: "FH",
      title: "Family Hub",
      desc: "Support every generation.",
    },
  ];

  return (
    <section className="px-16 py-24">
      <h2 className="text-5xl font-bold text-center mb-16">
        How Can AURA X Help You?
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="bg-slate-900 rounded-2xl p-8 border border-slate-700 hover:border-violet-500 hover:-translate-y-2 transition-all duration-300"
          >
            <div className="text-sm font-bold tracking-widest text-violet-400 mb-6">
              {feature.icon}
            </div>

            <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>

            <p className="text-slate-400">{feature.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Features;
