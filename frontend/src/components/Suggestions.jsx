function Suggestions({ suggestions = [] }) {
    return (
        <section className="suggestions-section">
            <h3>Improvement Suggestions</h3>

            {suggestions.length === 0 ? (
                <p>No improvement suggestions available.</p>
            ) : (
                <ul>
                    {suggestions.map((item, index) => (
                        <li key={index}>
                            <strong>{item.skill}:</strong>{" "}
                            {item.recommendation}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

export default Suggestions;