from fer.fer import FER
import cv2
import numpy as np

detector = FER()

def detect_face_emotion(image_bytes):
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    emotions = detector.detect_emotions(img)
    if emotions:
        dominant = max(emotions[0]["emotions"], key=emotions[0]["emotions"].get)
        return {"emotion": dominant, "confidence": emotions[0]["emotions"][dominant]}
    return {"emotion": "neutral", "confidence": 0.0}
