# backend/models/text_emotion.py

from textblob import TextBlob

def detect_text_emotion(text: str):
    """
    Simple text emotion detector using sentiment polarity.
    Returns a pseudo emotion and confidence score.
    """
    blob = TextBlob(text)
    polarity = blob.sentiment.polarity

    if polarity > 0.3:
        return {"emotion": "happy", "confidence": float(polarity)}
    elif polarity < -0.3:
        return {"emotion": "sad", "confidence": float(abs(polarity))}
    else:
        return {"emotion": "neutral", "confidence": float(1 - abs(polarity))}
