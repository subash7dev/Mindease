from fastapi import FastAPI
from pydantic import BaseModel
import base64
import numpy as np
import cv2
from deepface import DeepFace

app = FastAPI()

class ImageData(BaseModel):
    image: str  # base64 image string

@app.post("/analyze_face")
async def analyze_face(data: ImageData):
    try:
        img_bytes = base64.b64decode(data.image.split(",")[1])
        img_np = np.frombuffer(img_bytes, np.uint8)
        img = cv2.imdecode(img_np, cv2.IMREAD_COLOR)
        result = DeepFace.analyze(img, actions=['emotion'], enforce_detection=False)
        dominant_emotion = result[0]['dominant_emotion']
        return {"emotion": dominant_emotion}
    except Exception as e:
        return {"error": str(e)}
