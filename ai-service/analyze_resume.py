
import sys
import json
from pathlib import Path

from extract_resume import extract_resume_text
from text_cleaner import clean_resume_text
from skill_extractor import extract_skills
from job_matcher import match_resume_with_job
from resume_suggestions import generate_suggestions
from tfidf_matcher import calculate_text_similarity


def analyze_resume(pdf_path, job_description):

    # Step 1: Extract text
    resume_text = extract_resume_text(pdf_path)

    if not resume_text:
        raise ValueError("Resume text could not be extracted")

    # Step 2: Clean text
    cleaned_resume = clean_resume_text(resume_text)
    cleaned_job = clean_resume_text(job_description)

    # Step 3: Extract skills
    resume_skills = extract_skills(cleaned_resume)

    # Step 4: Calculate skill match
    match_result = match_resume_with_job(
        resume_skills,
        cleaned_job
    )

    # Step 5: Calculate TF-IDF similarity
    tfidf_score = calculate_text_similarity(
        cleaned_resume,
        cleaned_job
    )

    # Step 6: Generate suggestions
    suggestions = generate_suggestions(
        match_result["missing_skills"]
    )

    # Step 7: Return structured results
    return {
        "resume_skills": resume_skills,
        "required_skills": match_result["required_skills"],
        "matched_skills": match_result["matched_skills"],
        "missing_skills": match_result["missing_skills"],
        "skill_match_score": match_result["match_score"],
        "tfidf_similarity_score": tfidf_score,
        "suggestions": suggestions
    }


if __name__ == "__main__":
    try:
        if len(sys.argv) != 3:
            raise ValueError(
                "Usage: python analyze_resume.py "
                "<pdf_path> <job_description>"
            )

        pdf_path = Path(sys.argv[1])
        job_description = sys.argv[2]

        result = analyze_resume(pdf_path, job_description)

        # Output JSON for Node.js to read
        print(json.dumps(result))

    except Exception as error:
        print(
            json.dumps({"error": str(error)}),
            file=sys.stderr
        )
        sys.exit(1)
