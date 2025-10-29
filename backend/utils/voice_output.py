import asyncio
import pyttsx3

async def speak_emotion(emotion: str):
    """
    Convert emotion label to speech asynchronously
    """
    print(f"🗣️ Speaking emotion: {emotion}")
    loop = asyncio.get_event_loop()
    await loop.run_in_executor(None, _speak_sync, emotion)


def _speak_sync(emotion: str):
    engine = pyttsx3.init()
    engine.say(f"You seem {emotion} right now.")
    engine.runAndWait()
