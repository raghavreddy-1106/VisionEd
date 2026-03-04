import easyocr
import pytesseract
from PIL import Image
import os

# Initialize EasyOCR Reader once
try:
    reader = easyocr.Reader(['en'])
except Exception as e:
    reader = None
    print(f"Warning: EasyOCR failed to initialize: {e}")

def extract_text_from_image_easyocr(image_path: str) -> str:
    """Extract text from image using EasyOCR."""
    if not reader:
        return ""
    try:
        results = reader.readtext(image_path)
        return "\n".join([text for _, text, _ in results])
    except Exception as e:
        print(f"EasyOCR error: {e}")
        return ""

def extract_text_from_image_tesseract(image_path: str) -> str:
    """Extract text from image using Tesseract OCR."""
    try:
        img = Image.open(image_path)
        return pytesseract.image_to_string(img)
    except Exception as e:
        print(f"Tesseract OCR error: {e}")
        return ""

def process_image(image_path: str) -> str:
    """Main function to extract text from scanned images. Tries EasyOCR first, falls back to Tesseract."""
    if not os.path.exists(image_path):
        return ""
    
    # Try EasyOCR
    text = extract_text_from_image_easyocr(image_path)
    
    # Fallback to Tesseract if empty
    if not text.strip():
        text = extract_text_from_image_tesseract(image_path)
        
    return text.strip()
