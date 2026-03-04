# VisionEd+ – AI Voice Learning Assistant

VisionEd+ is a powerful full-stack AI web application designed specifically for visually impaired students. It converts educational PDFs, scanned textbooks, handwritten notes, and diagrams into clear, natural voice explanations, making learning more accessible.

## Features

- **PDF Text Extraction**: Extracts text seamlessly from digital PDFs using PyMuPDF and PDFMiner.
- **Scanned Document OCR**: Supports OCR for images and scanned PDFs utilizing EasyOCR and Tesseract.
- **Diagram Understanding**: Leverages the HuggingFace BLIP vision-language model to caption and explain educational diagrams.
- **AI Content Simplification**: Uses NLP (DistilBART/T5) to summarize and translate complex terminology into student-friendly explanations.
- **Natural Voice Generation**: Converts the simplified text into smooth, human-like speech via Microsoft Edge TTS integration.
- **Classroom Assist Mode**: Built-in support to capture photos of blackboards/slides and directly narrate the extracted simplified content.
- **Accessible UI**: A modern interface built with React, Tailwind CSS, and Framer Motion—featuring high-contrast colors, large buttons, and screen-reader compatibility.

## System Architecture

The application comprises two main elements:
1. **Frontend**: Vite + React + TypeScript + TailwindCSS + Framer Motion.
2. **Backend**: FastAPI (Python) with highly modularized processors for OCR, NLP, Computer Vision, and TTS.

```mermaid
graph TD
    UI[Frontend: React + Tailwind] -->|Uploads PDF/Image| API[Backend: FastAPI]
    API -->|Process Text PDFs| PDF[pdf_processor.py]
    API -->|Process Scanned Docs| OCR[ocr_engine.py]
    API -->|Analyze Images| Vision[diagram_analyzer.py - BLIP]
    
    PDF --> NLP[summarizer.py - HuggingFace]
    OCR --> NLP
    Vision --> NLP
    
    NLP -->|Simplified Content| TTS[speech_generator.py - Edge TTS]
    TTS -->|Audio URL| UI
```

## Setup & Installation

Follow these steps to run VisionEd+ locally on your machine for a hackathon demo:

### Prerequisites
- Node.js (v16+)
- Python 3.10+
- (Optional but recommended) Tesseract system binaries installed (`brew install tesseract` on Mac or `apt-get install tesseract-ocr` on Ubuntu).

### 1. Start the Backend

```bash
cd backend

# Create a virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install --use-pep517 -r requirements.txt

# Start the FastAPI Server
uvicorn main:app --reload
```
The backend API will run at: `http://127.0.0.1:8000`

### 2. Start the Frontend

In a new terminal:

```bash
cd frontend

# Install NodeJS packages
npm install

# Start Vite React server
npm run dev
```
The frontend application will be visible at: `http://localhost:5173`

## Demo Instructions
1. Open up the React application in your browser.
2. Select **Upload PDF** and drop an educational document or scanned image.
3. Wait for the processing steps *(Extraction, Diagram Understanding, AI Simplification, Audio Generation)*.
4. An audio player will smoothly slide up from the bottom of the screen—hit **Play** to listen to the natural voice narration.
5. In **Classroom Mode**, upload an image of a blackboard to see the specialized rapid-extraction pipeline in action.
