import { useState } from "react";

function ResumeUpload({ onAnalyze, loading }) {
    const [file, setFile] = useState(null);
    const [jobDescription, setJobDescription] = useState("");

    const handleSubmit = (event) => {
        event.preventDefault();
        onAnalyze(file, jobDescription);
    };

    return (
        <form className="upload-form" onSubmit={handleSubmit}>
            <h2>Upload Resume</h2>

            <label htmlFor="resume">Select PDF Resume</label>

            <input
                id="resume"
                type="file"
                accept=".pdf,application/pdf"
                onChange={(event) => {
                    setFile(event.target.files[0] || null);
                }}
                required
            />

            <label htmlFor="jobDescription">Job Description</label>

            <textarea
                id="jobDescription"
                rows="6"
                value={jobDescription}
                onChange={(event) => {
                    setJobDescription(event.target.value);
                }}
                placeholder="Paste the job description here..."
                required
            />

            <button type="submit" disabled={loading}>
                {loading ? "Analyzing..." : "Analyze Resume"}
            </button>
        </form>
    );
}

export default ResumeUpload;