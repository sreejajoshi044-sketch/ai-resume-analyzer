const pool = require("../config/db");

// Save resume analysis
async function saveResumeAnalysis(filename, jobDescription, analysis) {
    const query = `
        INSERT INTO resume_analyses (
            resume_filename,
            job_description,
            skill_match_score,
            tfidf_similarity_score,
            matched_skills,
            missing_skills,
            suggestions
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, created_at
    `;

    const values = [
        filename,
        jobDescription,
        analysis.skill_match_score,
        analysis.tfidf_similarity_score,
        JSON.stringify(analysis.matched_skills || []),
        JSON.stringify(analysis.missing_skills || []),
        JSON.stringify(analysis.suggestions || [])
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
}

// Retrieve last 50 resume analyses
async function getResumeHistory() {
    const query = `
        SELECT
            id,
            resume_filename,
            skill_match_score,
            tfidf_similarity_score,
            matched_skills,
            missing_skills,
            suggestions,
            created_at
        FROM resume_analyses
        ORDER BY created_at DESC, id DESC
        LIMIT 50
    `;

    const result = await pool.query(query);

    return result.rows;
}

module.exports = {
    saveResumeAnalysis,
    getResumeHistory
};