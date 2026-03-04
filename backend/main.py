from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
import os
import shutil
import uuid

# Import custom processors
from pdf_processor import process_pdf
from ocr_engine import process_image
from diagram_analyzer import analyze_diagram
from summarizer import simplify_text
from speech_generator import generate_speech
from classroom_mode import process_classroom_capture

app = FastAPI(title="VisionEd+ API", description="AI Voice Learning Assistant Backend")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
AUDIO_DIR = "audio_output"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(AUDIO_DIR, exist_ok=True)

class TextPayload(BaseModel):
    text: str
    language: str = "en"

@app.get("/")
def read_root():
    return {"message": "Welcome to VisionEd+ API"}

@app.post("/upload-pdf")
async def upload_document(file: UploadFile = File(...)):
    """Handles uploading of a PDF or image file and returning its path."""
    ext = file.filename.split('.')[-1].lower()
    if ext not in ['pdf', 'png', 'jpg', 'jpeg']:
        raise HTTPException(status_code=400, detail="Invalid file type. Only PDF and images allowed.")

    filename = f"{uuid.uuid4().hex}_{file.filename}"
    file_location = os.path.join(UPLOAD_DIR, filename)
    
    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    return {"filename": filename, "filepath": file_location}

@app.post("/process-document")
async def process_document(payload: dict):
    """Extracts text and performs OCR based on file type."""
    filepath = payload.get("filepath")
    if not filepath or not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="File not found")
        
    ext = filepath.split('.')[-1].lower()
    text = ""
    if ext == 'pdf':
        text = process_pdf(filepath)
    else:
        # Standard image processing
        text = process_image(filepath)
        
    # Check if a diagram analysis is needed (basic detection or just run it alongside OCR for images)
    diagram_description = ""
    if ext in ['png', 'jpg', 'jpeg']:
        diagram_description = analyze_diagram(filepath)

    return {
        "extracted_text": text,
        "diagram_description": diagram_description
    }

@app.post("/generate-explanation")
async def generate_explanation(payload: TextPayload):
    """Simplifies the extracted terms into student-friendly explanations."""
    simplified_text = simplify_text(payload.text)
    return {"simplified_text": simplified_text}

@app.post("/generate-audio")
async def create_audio(payload: TextPayload):
    """Generates audio for the provided text."""
    audio_path = await generate_speech(payload.text, payload.language)
    if not audio_path:
        raise HTTPException(status_code=500, detail="Audio generation failed")
    
    # Return just the filename so client can fetch via GET
    filename = os.path.basename(audio_path)
    return {"audio_url": f"/download-audio?file={filename}"}

@app.get("/download-audio")
async def download_audio(file: str):
    """Endpoint for returning the generated audio."""
    file_path = os.path.join(AUDIO_DIR, file)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Audio file not found")
    
    return FileResponse(file_path, media_type="audio/mpeg", filename=file)

@app.post("/classroom-mode")
async def classroom_capture(file: UploadFile = File(...)):
    """All-in-one endpoint for classroom mode."""
    ext = file.filename.split('.')[-1].lower()
    if ext not in ['png', 'jpg', 'jpeg']:
        raise HTTPException(status_code=400, detail="Please upload an image for classroom mode.")
        
    filename = f"{uuid.uuid4().hex}_{file.filename}"
    file_location = os.path.join(UPLOAD_DIR, filename)
    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    results = process_classroom_capture(file_location)
    return results
