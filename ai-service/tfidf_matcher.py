
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def calculate_text_similarity(resume_text, job_description):

    if not resume_text.strip() or not job_description.strip():
        return 0.0

    # Step 1: Create TF-IDF vectorizer
    vectorizer = TfidfVectorizer(stop_words="english")

    # Step 2: Convert text into numerical vectors
    tfidf_matrix = vectorizer.fit_transform([
        resume_text,
        job_description
    ])

    # Step 3: Calculate cosine similarity
    similarity = cosine_similarity(
        tfidf_matrix[0:1],
        tfidf_matrix[1:2]
    )[0][0]

    # Step 4: Convert similarity to percentage
    similarity_percentage = round(
        float(similarity) * 100, 2
    )

    return similarity_percentage


if __name__ == "__main__":

    resume = """
    Python developer experienced in React,
    Node.js, PostgreSQL and REST API development.
    """

    job = """
    Looking for a Python developer with React,
    Node.js and REST API development experience.
    """

    score = calculate_text_similarity(resume, job)

    print("TF-IDF Similarity Score:", score, "%")
