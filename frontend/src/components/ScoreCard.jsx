function ScoreCard({ title, score }) {
    const value = Number(score) || 0;
    const percentage = Math.min(100, Math.max(0, value));

    return (
        <div className="score-card">
            <h3>{title}</h3>

            <p className="score-value">
                {value.toFixed(2)}%
            </p>

            <div className="score-progress">
                <div
                    className="score-progress-fill"
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}

export default ScoreCard;