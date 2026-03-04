import edge_tts
import os
import uuid

AUDIO_DIR = "audio_output"
os.makedirs(AUDIO_DIR, exist_ok=True)

# Default sweet/natural voice
DEFAULT_VOICE = "en-US-AriaNeural"

async def generate_speech(text: str, lang: str = "en") -> str:
    """Generate speech from text using Microsoft Edge TTS and return the saved filepath."""
    if not text.strip():
        return ""
    
    # Selecting voice based on language
    voice = DEFAULT_VOICE
    if lang.startswith("es"):
        voice = "es-ES-AlvaroNeural"
    elif lang.startswith("fr"):
        voice = "fr-FR-DeniseNeural"
    elif lang.startswith("te"):
        voice = "te-IN-ShrutiNeural"
    elif lang.startswith("hi"):
        voice = "hi-IN-SwaraNeural"
        
    filename = f"{uuid.uuid4().hex}.mp3"
    filepath = os.path.join(AUDIO_DIR, filename)
    
    try:
        communicate = edge_tts.Communicate(text, voice)
        await communicate.save(filepath)
        return filepath
    except Exception as e:
        print(f"TTS Error: {e}")
        return ""
