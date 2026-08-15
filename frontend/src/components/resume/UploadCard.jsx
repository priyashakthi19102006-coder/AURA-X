import { useRef, useState } from "react";
import API from "../../services/api";

function UploadCard({
    setAnalysis,
    setResumeText
}) {

    const fileInputRef = useRef();

    const [uploading, setUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");

    function chooseFile() {
        fileInputRef.current.click();
    }

    async function handleFileChange(e) {

        const file = e.target.files[0];

        if (!file) return;

        setSelectedFile(file);
        setUploading(true);
        setErrorMessage("");

        try {

            const user = JSON.parse(localStorage.getItem("user") || "null");

            if (!user?.id) {
                setErrorMessage("Please sign in before uploading a resume.");
                setUploading(false);
                return;
            }

            const formData = new FormData();

            formData.append("resume", file);
            formData.append("user_id", user.id);

            const response = await API.post(
                "/resume/upload",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            console.log("Backend Response:", response.data);

            if (response.data.analysis) {

                setAnalysis(
                    response.data.analysis
                );

                localStorage.setItem(
                    "resume_text",
                    response.data.resume_text
                );

                setResumeText(
                    response.data.resume_text
                );

            } else {
                setErrorMessage("The resume uploaded, but no analysis was returned. Please try again.");
            }

        } catch (error) {

            console.log(error);

            setErrorMessage(
                error.response?.data?.message ||
                "Resume upload could not be completed. Please check the file and try again."
            );

        } finally {

            setUploading(false);

        }

    }

    return (

        <div className="mx-auto max-w-3xl">

            <div className="rounded-3xl border-2 border-dashed border-cyan-300/20 bg-white/[0.035] p-8 text-center shadow-2xl shadow-slate-950/25 backdrop-blur-xl transition hover:border-cyan-300/40 md:p-12">

                <div className="mb-6 text-7xl">
                    📄
                </div>

                <h2 className="mb-4 text-3xl font-bold">
                    Upload Resume
                </h2>

                <p className="mb-6 text-slate-400">
                    Drag-and-drop support is coming soon. PDF and DOCX files are supported today.
                </p>

                {selectedFile && (
                    <p className="mb-6 rounded-2xl border border-emerald-300/20 bg-emerald-400/10 px-4 py-3 text-emerald-200">
                        {selectedFile.name}
                    </p>
                )}

                {errorMessage && (
                    <p className="mb-6 rounded-2xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-100" role="alert">
                        {errorMessage}
                    </p>
                )}

                {uploading && (
                    <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-800">
                        <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" />
                    </div>
                )}

                <button
                    type="button"
                    onClick={chooseFile}
                    disabled={uploading}
                    className="rounded-2xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 px-8 py-4 text-lg font-semibold text-white shadow-xl shadow-cyan-950/30 transition hover:-translate-y-0.5 hover:shadow-cyan-500/20 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {uploading ? "Uploading..." : "Browse File"}
                </button>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    hidden
                    onChange={handleFileChange}
                />

            </div>

        </div>

    );

}

export default UploadCard;
