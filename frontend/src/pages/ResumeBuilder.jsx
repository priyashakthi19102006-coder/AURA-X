import { useState } from "react";

import UploadCard from "../components/resume/UploadCard";
import ResumeAnalysis from "../components/resume/ResumeAnalysis";

function ResumeBuilder() {

  const [analysis, setAnalysis] = useState("");

  return (

    <div className="min-h-screen bg-slate-950 text-white p-10">

      <h1 className="text-5xl font-bold mb-3">
        AI Resume Builder
      </h1>

      <p className="text-slate-400 mb-10">
        Upload your resume and let AURA X analyze it.
      </p>

      <UploadCard setAnalysis={setAnalysis} />

      <ResumeAnalysis analysis={analysis} />

    </div>

  );

}

export default ResumeBuilder;