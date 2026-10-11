CREATE TABLE IF NOT EXISTS public.resume_analyses (
    id SERIAL PRIMARY KEY,
    resume_filename VARCHAR(255) NOT NULL,
    job_description TEXT NOT NULL,
    skill_match_score NUMERIC(5,2),
    tfidf_similarity_score NUMERIC(5,2),
    matched_skills JSONB,
    missing_skills JSONB,
    suggestions JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
