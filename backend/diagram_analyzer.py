import torch
from transformers import BlipProcessor, BlipForConditionalGeneration
from PIL import Image
import os

# Initialize BLIP model (lazy loading can be used in production for faster startup)
try:
    processor = BlipProcessor.from_pretrained("Salesforce/blip-image-captioning-base")
    model = BlipForConditionalGeneration.from_pretrained("Salesforce/blip-image-captioning-base")
    device = "cuda" if torch.cuda.is_available() else "cpu"
    # mps for apple silicon
    if torch.backends.mps.is_available():
        device = "mps"
    model.to(device)
except Exception as e:
    print(f"Failed to load BLIP model: {e}")
    processor, model, device = None, None, "cpu"

def analyze_diagram(image_path: str) -> str:
    """Analyze a diagram or image and return a descriptive caption using BLIP."""
    if not os.path.exists(image_path) or not model:
        return "Image analysis not available."
    
    try:
        raw_image = Image.open(image_path).convert('RGB')
        
        # unconditional image captioning
        inputs = processor(raw_image, return_tensors="pt").to(device)
        out = model.generate(**inputs, max_new_tokens=50)
        caption = processor.decode(out[0], skip_special_tokens=True)
        
        return caption
    except Exception as e:
        print(f"Error analyzing diagram: {e}")
        return "Failed to analyze diagram."
