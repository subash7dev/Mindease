import React, { useEffect, useRef, useState } from "react";
import axios from "axios";

function EmotionRecorder() {
  const [recording, setRecording] = useState(false);
  const videoRef = useRef(null);
  const [emotions, setEmotions] = useState([]);

  // ✅ Initialize webcam
  useEffect(() => {
    if (recording) {
      navigator.mediaDevices
        .getUserMedia({ video: true })
        .then((stream) => {
          videoRef.current.srcObject = stream;
        })
        .catch((err) => console.error("Webcam error:", err));
    }
  }, [recording]);

  // 🎙️ Start both voice + face tracking
  const startRecording = async () => {
    try {
      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(micStream);
      recorder.start();
      console.log("🎤 Voice recording started...");
      setRecording(true);

      // Every 10 seconds → capture and send frame
      const interval = setInterval(async () => {
        if (!recording) return clearInterval(interval);
        captureAndAnalyze();
      }, 10000);

      recorder.onstop = () => {
        clearInterval(interval);
        micStream.getTracks().forEach((t) => t.stop());
        console.log("🛑 Recording stopped");
        setRecording(false);
      };
    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("Please allow mic access.");
    }
  };

  // 📸 Capture frame & send to backend
  const captureAndAnalyze = async () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 240;
    canvas.getContext("2d").drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const imageData = canvas.toDataURL("image/jpeg");

    try {
      const res = await axios.post("http://127.0.0.1:8000/analyze_face", { image: imageData });
      console.log("😄 Emotion:", res.data);
      setEmotions((prev) => [...prev, { time: new Date().toLocaleTimeString(), ...res.data }]);
    } catch (err) {
      console.error("Face analysis failed:", err);
    }
  };

  return (
    <div className="emotion-recorder">
      <h2>🎥 Emotion Recorder</h2>
      <video ref={videoRef} autoPlay muted width="320" height="240"></video>
      <br />
      {!recording ? (
        <button onClick={startRecording}>Start Emotion Recording</button>
      ) : (
        <button onClick={() => setRecording(false)}>Stop</button>
      )}

      <ul>
        {emotions.map((e, i) => (
          <li key={i}>
            {e.time} → {e.emotion}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default EmotionRecorder;
