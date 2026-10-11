
import re

SKILL_ALIASES = {
    "Python": ["python"],
    "Java": ["java"],
    "JavaScript": ["javascript", "java script"],
    "SQL": ["sql"],
    "HTML": ["html", "html5"],
    "CSS": ["css", "css3"],

    "React.js": ["react", "react.js", "reactjs"],
    "Node.js": ["node", "node.js", "nodejs"],
    "Express.js": ["express.js", "expressjs", "express js"],

    "PostgreSQL": ["postgresql", "postgres"],
    "MongoDB": ["mongodb", "mongo db"],

    "Git": ["git"],
    "GitHub": ["github"],
    "Redux": ["redux"],

    "REST API": [
        "rest api",
        "restful api",
        "rest apis",
        "restful apis"
    ],

    "Machine Learning": ["machine learning"],

    "NLP": [
        "nlp",
        "natural language processing"
    ],

    "NumPy": ["numpy"],
    "Pandas": ["pandas"],

    "Scikit-learn": [
        "scikit-learn",
        "scikit learn",
        "sklearn"
    ],

    "Postman": ["postman"],
    "Docker": ["docker"],
    "AWS": ["aws"]
}


def extract_skills(text):

    if not isinstance(text, str) or not text.strip():
        return []

    text = re.sub(r"-\s*\n\s*", "", text)
    text = text.lower()

    found_skills = set()

    for skill_name, aliases in SKILL_ALIASES.items():

        for alias in aliases:

            pattern = (
                r"(?<!\w)"
                + re.escape(alias)
                + r"(?!\w)"
            )

            if re.search(pattern, text):
                found_skills.add(skill_name)
                break

    return sorted(found_skills)
