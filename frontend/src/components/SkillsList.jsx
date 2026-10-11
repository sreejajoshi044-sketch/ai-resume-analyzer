function SkillsList({ title, skills = [] }) {
    return (
        <section className="skills-section">
            <h3>{title}</h3>

            {skills.length === 0 ? (
                <p>No skills found.</p>
            ) : (
                <div className="skill-tags">
                    {skills.map((skill) => (
                        <span className="skill-tag" key={skill}>
                            {skill}
                        </span>
                    ))}
                </div>
            )}
        </section>
    );
}

export default SkillsList;