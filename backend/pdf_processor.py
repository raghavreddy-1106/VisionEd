import fitz  # PyMuPDF
from pdfminer.high_level import extract_text as pdfminer_extract

def extract_text_pymupdf(file_path: str) -> str:
    """Extract text from a PDF document using PyMuPDF."""
    text = ""
    try:
        doc = fitz.open(file_path)
        for page in doc:
            text += page.get_text() + "\n"
        doc.close()
    except Exception as e:
        print(f"PyMuPDF Extraction Error: {e}")
    return text.strip()

def extract_text_pdfminer(file_path: str) -> str:
    """Fallback text extraction using pdfminer.six."""
    try:
        return pdfminer_extract(file_path).strip()
    except Exception as e:
        print(f"PDFMiner Extraction Error: {e}")
        return ""

def process_pdf(file_path: str) -> str:
    """Main function to extract text. Tries PyMuPDF first, then falls back to pdfminer."""
    text = extract_text_pymupdf(file_path)
    if not text:
        text = extract_text_pdfminer(file_path)
    return text
