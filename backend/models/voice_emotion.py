import tempfile, torchaudio
from speechbrain.inference.interfaces import foreign_class

def detect_voice_emotion(audio_bytes):
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".wav")
    tmp.write(audio_bytes); tmp.close()
    model = foreign_class(source="speechbrain/emotion-recognition-wav2vec2-IEMOCAP", pymodule_file="custom_interface.py", classname="CustomInterface")
    prediction = model.classify_file(tmp.name)
    return {"emotion": prediction["label"], "confidence": prediction["score"]}
