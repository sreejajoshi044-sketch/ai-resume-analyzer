
from skill_extractor import extract_skills

resume_text = """
I have experience with ReactJS, NodeJS,
ExpressJS, Postgres, Python and RESTful API.
"""

job_description = """
We need a developer with React.js,
Node.js, Express.js, PostgreSQL,
Python and REST API experience.
"""

resume_skills = extract_skills(resume_text)
job_skills = extract_skills(job_description)

print("Resume Skills:", resume_skills)
print("Job Skills:", job_skills)

print(
    "Are normalized skills equal?",
    resume_skills == job_skills
)
