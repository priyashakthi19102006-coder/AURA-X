import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../services/api";
import ResumeAnalysis from "../components/resume/ResumeAnalysis";

function ViewResume() {

    const { id } = useParams();

    const [analysis, setAnalysis] = useState(null);

    const loadResume = useCallback(async () => {

        try {

            const response = await API.get(`/resume/${id}`);

            setAnalysis(
                JSON.parse(response.data.resume.analysis)
            );

        } catch (error) {

            console.log(error);

        }

    }, [id]);

    useEffect(() => {
        const timerId = setTimeout(() => {
            void loadResume();
        }, 0);

        return () => clearTimeout(timerId);
    }, [loadResume]);

    function downloadReport() {

        window.open(
            `http://127.0.0.1:5000/resume/report/${id}`,
            "_blank"
        );

    }

    if (!analysis) {

        return (
            <div className="min-h-screen bg-slate-950 text-white flex justify-center items-center">
                Loading...
            </div>
        );

    }

    return (

        <div className="min-h-screen bg-slate-950 text-white p-10">

            <h1 className="text-5xl font-bold mb-10">
                Previous Resume Analysis
            </h1>

            <ResumeAnalysis analysis={analysis} />

            <div className="flex justify-center mt-8">

                <button
                    onClick={downloadReport}
                    className="bg-green-600 hover:bg-green-700 px-8 py-3 rounded-xl"
                >
                    📥 Download PDF Report
                </button>

            </div>

        </div>

    );

}

export default ViewResume;
