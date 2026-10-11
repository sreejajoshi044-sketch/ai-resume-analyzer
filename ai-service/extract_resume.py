
import pdfplumber
from pathlib import Path


def extract_resume_text(pdf_path):
    # Check if the PDF file exists
    if not Path(pdf_path).is_file():
        return ""

    extracted_text = []

    # Open and read the PDF
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()

            if text:
                extracted_text.append(text)

    # Combine all pages into one string
    return "\n".join(extracted_text)


if __name__ == "__main__":
    pdf_path = (
        Path(__file__).resolve().parent.parent
        / "backend"
        / "uploads"
        / "sample.pdf"
    )

    try:
        resume_text = extract_resume_text(pdf_path)

        if resume_text:
            print("EXTRACTED RESUME TEXT:\n")
            print(resume_text)
        else:
            print("No text found or PDF file missing.")

    except Exception as error:
        print("Error:", error)
