import { useState } from "react";
import API from "../services/api";

function CoverLetter() {

    const [company, setCompany] = useState("");
    const [role, setRole] = useState("");
    const [jobDescription, setJobDescription] = useState("");
    const [coverLetter, setCoverLetter] = useState("");
    const [loading, setLoading] = useState(false);

    async function generateCoverLetter() {

        const resumeText = localStorage.getItem("resume_text");

        if (!resumeText) {
            alert("Upload your resume first.");
            return;
        }

        setLoading(true);

        try {

            const response = await API.post(
                "/cover-letter",
                {
                    resume_text: resumeText,
                    company_name: company,
                    job_role: role,
                    job_description: jobDescription
                }
            );

            setCoverLetter(
                response.data.cover_letter
            );

        } catch (error) {

            console.log(error);

            alert("Unable to generate cover letter.");

        } finally {

            setLoading(false);

        }

    }

    return (

        <div className="min-h-screen bg-slate-950 text-white p-10">

            <h1 className="text-5xl font-bold">

                ✉ AI Cover Letter Generator

            </h1>

            <p className="text-slate-400 mt-3">

                Generate a professional cover letter.

            </p>

            <input

                value={company}

                onChange={(e) =>
                    setCompany(e.target.value)
                }

                placeholder="Company Name"

                className="w-full bg-slate-900 rounded-xl p-4 mt-10"

            />

            <input

                value={role}

                onChange={(e) =>
                    setRole(e.target.value)
                }

                placeholder="Job Role"

                className="w-full bg-slate-900 rounded-xl p-4 mt-5"

            />

            <textarea

                value={jobDescription}

                onChange={(e) =>
                    setJobDescription(e.target.value)
                }

                placeholder="Paste Job Description"

                className="w-full h-64 bg-slate-900 rounded-xl p-4 mt-5"

            />

            <button

                onClick={generateCoverLetter}

                className="mt-8 bg-violet-600 hover:bg-violet-700 px-8 py-4 rounded-xl"

            >

                {

                    loading

                        ? "Generating..."

                        : "✨ Generate Cover Letter"

                }

            </button>

            {

                coverLetter && (

                    <div className="bg-slate-900 rounded-3xl p-8 mt-10">

                        <h2 className="text-3xl font-bold mb-6">

                            Cover Letter

                        </h2>

                        <pre className="whitespace-pre-wrap">

                            {coverLetter}

                        </pre>

                    </div>

                )

            }

        </div>

    );

}

export default CoverLetter;