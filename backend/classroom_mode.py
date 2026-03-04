from ocr_engine import process_image
from summarizer import simplify_text
from diagram_analyzer import analyze_diagram

def process_classroom_capture(image_path: str) -> dict:
    """End-to-end processing for classroom captures and image uploads."""
    # Step 1: Extract Text via OCR
    text = process_image(image_path)
    
    # Step 2: Extract Image Caption via BLIP
    caption = analyze_diagram(image_path)
    
    # If both are empty or failed, return early
    if not text.strip() and (not caption.strip() or "Image analysis not available" in caption or "Failed to analyze diagram" in caption):
        return {"original_text": "", "simplified_text": "No readable text or recognizable objects detected in the image."}
    
    # Combine the context
    combined_context = ""
    if text.strip():
        combined_context += f"Text in image: {text}\n"
    if caption.strip() and "Image analysis not available" not in caption and "Failed to analyze diagram" not in caption:
        combined_context += f"Visual description: This is an image of {caption}.\n"
        
    # Step 3: Simplify Content
    # We pass the combined context so the AI explains the objects/text found.
    simplified = simplify_text(combined_context)
    
    return {
        "original_text": combined_context.strip(),
        "simplified_text": simplified
    }
