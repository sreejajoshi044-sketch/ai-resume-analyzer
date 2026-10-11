import { useCallback, useEffect, useState } from "react";

import ResumeUpload from "./components/ResumeUpload";
import ScoreCard from "./components/ScoreCard";
import SkillsList from "./components/SkillsList";
import Suggestions from "./components/Suggestions";
import AnalysisHistory from "./components/AnalysisHistory";

import "./App.css";
const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

function App() {
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyError, setHistoryError] = useState("");

    // Fetch saved analyses
    const fetchHistory = useCallback(async () => {
        setHistoryLoading(true);
        setHistoryError("");

        try {
            const response = await fetch(`${API_BASE}/api/resume/history`);

            if (!response.ok) {
                throw new Error("Unable to fetch resume history");
            }

            const data = await response.json();

            setHistory(data.history || []);

        } catch (err) {
            setHistoryError(err.message);
        } finally {
            setHistoryLoading(false);
        }
    }, []);

    // Load history when app opens
    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    // Analyze uploaded resume
    const handleAnalyze = async (file, jobDescription) => {
        setLoading(true);
        setError("");
        setAnalysis(null);

        try {
            if (!file) {
                throw new Error("Please select a PDF resume");
            }

            if (!jobDescription?.trim()) {
                throw new Error("Please enter a job description");
            }

            const formData = new FormData();
            formData.append("resume", file);
            formData.append("jobDescription", jobDescription);

            const response = await fetch(`${API_BASE}/api/resume/analyze`, {
                method: "POST",
                body: formData
            });

            const responseText = await response.text();

            let data;

            try {
                data = JSON.parse(responseText);
            } catch {
                throw new Error("Server returned an invalid response");
            }

            if (!response.ok) {
                throw new Error(
                    data.message || "Resume analysis failed"
                );
            }

            setAnalysis(data.analysis);

            // Refresh history after saving a new analysis
            await fetchHistory();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="app-container">
            <header className="app-header">
                <h1>AI Resume Analyzer</h1>
                <p>
                    Upload your resume and compare it with a job description
                    using NLP and skill matching.
                </p>
            </header>

            <ResumeUpload
                onAnalyze={handleAnalyze}
                loading={loading}
            />

            {error && (
                <p className="error-message">{error}</p>
            )}

            {analysis && (
                <section className="analysis-results">
                    <h2>Resume Analysis Results</h2>

                    <div className="scores-grid">
                        <ScoreCard
                            title="Skill Match Score"
                            score={analysis.skill_match_score}
                        />

                        <ScoreCard
                            title="TF-IDF Similarity"
                            score={analysis.tfidf_similarity_score}
                        />
                    </div>

                    <SkillsList
                        title="Matched Skills"
                        skills={analysis.matched_skills || []}
                    />

                    <SkillsList
                        title="Missing Skills"
                        skills={analysis.missing_skills || []}
                    />

                    <Suggestions
                        suggestions={analysis.suggestions || []}
                    />
                </section>
            )}

            <AnalysisHistory
                history={history}
                loading={historyLoading}
                error={historyError}
                onRefresh={fetchHistory}
            />
        </main>
    );
}

export default App;
