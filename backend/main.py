# backend/main.py
from fastapi import FastAPI, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from models.face_emotion import detect_face_emotion
from models.voice_emotion import detect_voice_emotion
from models.text_emotion import detect_text_emotion
from utils.voice_output import speak_emotion
from fer import FER
import base64
import cv2
import numpy as np
import asyncio

# -------------------------------------------------
# 🚀 Initialize FastAPI app
# -------------------------------------------------
app = FastAPI(title="MindEase AI", version="2.0")

# -------------------------------------------------
# 🌐 Enable CORS (for React frontend)
# -------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------------------
# 📸 Input schema for face detection
# -------------------------------------------------
class ImageData(BaseModel):
    image: str  # base64-encoded image data

# -------------------------------------------------
# 🧠 Unified Emotion Analysis Route (face + voice + text)
# -------------------------------------------------
@app.post("/analyze/")
async def analyze_emotion(
    image: UploadFile = None,
    audio: UploadFile = None,
    text: str = Form(None)
):
    """
    Accepts image/audio/text and returns the dominant emotion.
    """
    result = {}

    # 🧩 Face Emotion Detection
    if image:
        try:
            image_data = await image.read()
            result["face"] = detect_face_emotion(image_data)
        except Exception as e:
            result["face"] = {"emotion": "neutral", "confidence": 0.0, "error": str(e)}

    # 🎙️ Voice Emotion Detection
    if audio:
        try:
            audio_data = await audio.read()
            result["voice"] = detect_voice_emotion(audio_data)
        except Exception as e:
            result["voice"] = {"emotion": "neutral", "confidence": 0.0, "error": str(e)}

    # 💬 Text Emotion Detection
    if text:
        try:
            result["text"] = detect_text_emotion(text)
        except Exception as e:
            result["text"] = {"emotion": "neutral", "confidence": 0.0, "error": str(e)}

    # 🏁 Validate input
    if not result:
        return {"error": "No valid input provided"}

    # ✅ Pick the highest-confidence emotion overall
    valid_results = [r for r in result.values() if "confidence" in r]
    if valid_results:
        final_emotion = max(valid_results, key=lambda r: r["confidence"])["emotion"]
    else:
        final_emotion = "neutral"

    # 🔊 Speak emotion asynchronously (non-blocking)
    asyncio.create_task(speak_emotion(final_emotion))

    return {"emotion": final_emotion, "details": result}


# -------------------------------------------------
# 🎥 Face Emotion Detection (Webcam Snapshot → FER)
# -------------------------------------------------
@app.post("/analyze_face")
async def analyze_face(data: ImageData):
    """
    Accepts base64-encoded webcam image → returns dominant emotion using FER.
    """
    try:
        # Decode base64 → OpenCV image
        header, encoded = data.image.split(",", 1)
        img_bytes = base64.b64decode(encoded)
        img_np = np.frombuffer(img_bytes, np.uint8)
        img = cv2.imdecode(img_np, cv2.IMREAD_COLOR)

        detector = FER(mtcnn=True)
        emotions = detector.detect_emotions(img)

        if emotions:
            dominant_emotion = max(emotions[0]["emotions"], key=emotions[0]["emotions"].get)
            return {"emotion": dominant_emotion}
        else:
            return {"emotion": "neutral"}  # No face detected → neutral
    except Exception as e:
        return {"error": str(e)}


# -------------------------------------------------
# ▶️ Run Server
# -------------------------------------------------
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
