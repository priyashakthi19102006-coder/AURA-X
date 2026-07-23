import { useRef, useState } from "react";
import API from "../../services/api";

function UploadCard({
    setAnalysis,
    setResumeText
}) {

    const fileInputRef = useRef();

    const [uploading, setUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);

    function chooseFile() {
        fileInputRef.current.click();
    }

    async function handleFileChange(e) {

        const file = e.target.files[0];

        if (!file) return;

        setSelectedFile(file);
        setUploading(true);

        try {

            const user = JSON.parse(localStorage.getItem("user"));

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
                alert("No analysis received.");
            }

        } catch (error) {

            console.log(error);

            alert(
                error.response?.data?.message ||
                error.message
            );

        } finally {

            setUploading(false);

        }

    }

    return (

        <div className="max-w-3xl mx-auto">

            <div className="bg-slate-900 rounded-3xl p-12 border-2 border-dashed border-slate-700 text-center">

                <div className="text-7xl mb-6">
                    📄
                </div>

                <h2 className="text-3xl font-bold mb-4">
                    Upload Resume
                </h2>

                <p className="text-slate-400 mb-6">
                    PDF or DOCX
                </p>

                {selectedFile && (
                    <p className="text-green-400 mb-6">
                        {selectedFile.name}
                    </p>
                )}

                <button
                    onClick={chooseFile}
                    disabled={uploading}
                    className="bg-violet-600 hover:bg-violet-700 px-8 py-4 rounded-xl text-lg font-semibold transition disabled:opacity-50"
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