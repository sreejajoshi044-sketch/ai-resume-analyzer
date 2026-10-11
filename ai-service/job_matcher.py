
from skill_extractor import extract_skills


def match_resume_with_job(resume_skills, job_description):

    # Step 1: Extract required skills from job description
    job_skills = extract_skills(job_description)

    # Step 2: Convert lists into sets
    resume_set = set(resume_skills)
    job_set = set(job_skills)

    # Step 3: Find matching skills
    matched_skills = resume_set.intersection(job_set)

    # Step 4: Find missing skills
    missing_skills = job_set.difference(resume_set)

    # Step 5: Calculate skill match percentage
    if len(job_set) == 0:
        match_score = 0
    else:
        match_score = (
            len(matched_skills) / len(job_set)
        ) * 100

    return {
        "match_score": round(match_score, 2),
        "matched_skills": sorted(matched_skills),
        "missing_skills": sorted(missing_skills),
        "required_skills": sorted(job_set)
    }


if __name__ == "__main__":

    resume_skills = [
        "Python",
        "React.js",
        "Node.js",
        "PostgreSQL"
    ]

    job_description = """
    Looking for a developer with experience in
    Python, React.js, Node.js, PostgreSQL and Docker.
    """

    result = match_resume_with_job(
        resume_skills,
        job_description
    )

    print("Match Score:", result["match_score"], "%")
    print("Matched Skills:", result["matched_skills"])
    print("Missing Skills:", result["missing_skills"])

