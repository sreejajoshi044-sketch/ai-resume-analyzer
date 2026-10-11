import React from "react";

function AnalysisHistory({ history, loading, error, onRefresh }) {
    return (
        <section className="history-section">
            <div className="history-heading">
                <h2>Resume Analysis History</h2>

                <button
                    type="button"
                    onClick={onRefresh}
                    disabled={loading}
                >
                    {loading ? "Loading..." : "Refresh History"}
                </button>
            </div>

            {error && <p className="error-message">{error}</p>}

            {!loading && history.length === 0 && !error && (
                <p>No resume analyses saved yet.</p>
            )}

            <div className="history-list">
                {history.map((item) => (
                    <article key={item.id} className="history-card">
                        <h3>{item.resume_filename}</h3>

                        <p>
                            <strong>Analysis ID:</strong> {item.id}
                        </p>

                        <p>
                            <strong>Skill Match:</strong>{" "}
                            {Number(item.skill_match_score).toFixed(2)}%
                        </p>

                        <p>
                            <strong>TF-IDF Similarity:</strong>{" "}
                            {Number(item.tfidf_similarity_score).toFixed(2)}%
                        </p>

                        <p>
                            <strong>Matched Skills:</strong>{" "}
                            {(item.matched_skills || []).join(", ") || "None"}
                        </p>

                        <p>
                            <strong>Missing Skills:</strong>{" "}
                            {(item.missing_skills || []).join(", ") || "None"}
                        </p>

                        <div>
                            <strong>Suggestions:</strong>

                            {(item.suggestions || []).length === 0 ? (
                                <p>No suggestions available.</p>
                            ) : (
                                <ul>
                                    {item.suggestions.map((suggestion, index) => (
                                        <li key={index}>
                                            <strong>{suggestion.skill}:</strong>{" "}
                                            {suggestion.recommendation}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <p className="history-date">
                            Analyzed:{" "}
                            {item.created_at
                                ? new Date(item.created_at).toLocaleString()
                                : "Unknown"}
                        </p>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default AnalysisHistory;