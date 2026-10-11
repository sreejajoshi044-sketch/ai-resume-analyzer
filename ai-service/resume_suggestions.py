
SKILL_RECOMMENDATIONS = {
    "Docker": "Learn Docker and containerization.",
    "AWS": "Learn AWS cloud deployment.",
    "Python": "Practice Python projects.",
    "React.js": "Build projects using React.",
    "Node.js": "Practice Node.js backend development."
}


def generate_suggestions(missing_skills):
    suggestions = []

    for skill in missing_skills:
        recommendation = SKILL_RECOMMENDATIONS.get(
            skill,
            f"Learn {skill} and build a project."
        )

        suggestions.append({
            "skill": skill,
            "recommendation": recommendation
        })

    return suggestions
