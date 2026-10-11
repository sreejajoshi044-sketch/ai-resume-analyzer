
from pathlib import Path

from extract_resume import extract_resume_text
from text_cleaner import clean_resume_text
from skill_extractor import extract_skills
from job_matcher import match_resume_with_job


# Step 1: Locate the PDF resume
pdf_path = (
    Path(__file__).resolve().parent.parent
    / "backend"
    / "uploads"
    / "sample.pdf"
)

# Step 2: Sample Full-Stack Developer job description
job_description = """
We are hiring a Full Stack Developer.

Required skills:
JavaScript, React.js, Node.js, Express.js,
PostgreSQL, Python, Docker, AWS, Git.

Candidates should have experience developing
REST APIs and working with databases.
"""


try:
    # Step 3: Extract text from PDF
    resume_text = extract_resume_text(pdf_path)

    if not resume_text:
        print("Unable to extract resume text.")

    else:
        # Step 4: Clean extracted text
        cleaned_text = clean_resume_text(resume_text)

        # Step 5: Extract resume skills
        resume_skills = extract_skills(cleaned_text)

        # Step 6: Compare resume with job description
        result = match_resume_with_job(
            resume_skills,
            job_description
        )

        # Step 7: Display results
        print("\n===== AI RESUME ANALYZER =====")

        print("\nResume Skills:")
        for skill in resume_skills:
            print("-", skill)

        print("\nRequired Job Skills:")
        for skill in result["required_skills"]:
            print("-", skill)

        print("\nMatched Skills:")
        for skill in result["matched_skills"]:
            print("-", skill)

        print("\nMissing Skills:")
        for skill in result["missing_skills"]:
            print("-", skill)

        print(
            "\nSkill Match Score:",
            result["match_score"],
            "%"
        )

except Exception as error:
    print("Error analyzing resume:", error)
