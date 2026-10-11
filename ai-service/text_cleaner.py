
import re


def clean_resume_text(text):

    # Step 1: Remove hyphens caused by line breaks
    text = re.sub(r"-\s*\n\s*", "", text)

    # Step 2: Replace remaining line breaks with spaces
    text = re.sub(r"\s*\n\s*", " ", text)

    # Step 3: Add spaces after commas if missing
    text = re.sub(r",(?=\S)", ", ", text)

    # Step 4: Add spaces between lowercase and uppercase
    # Example: andSQL -> and SQL
    text = re.sub(r"([a-z])([A-Z])", r"\1 \2", text)

    # Step 5: Remove extra spaces
    text = re.sub(r"\s+", " ", text)

    return text.strip()


if __name__ == "__main__":

    sample_text = "I know Re-\nact.js,Python,andSQL."

    cleaned_text = clean_resume_text(sample_text)

    print("Original:", repr(sample_text))
    print("Cleaned:", cleaned_text)
