import React, { useState, useEffect, useRef } from "react";
import Avatar from "./Avatar";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([]);
  const [textInput, setTextInput] = useState("");
  const [emotion, setEmotion] = useState(null);
  const lastEmotion = useRef(null);
  const videoRef = useRef(null);
  const audioRef = useRef(new Audio());

  // --------------------------
  // 🧠 Send text to backend
  // --------------------------
  const analyzeTextEmotion = async (text) => {
    try {
      const formData = new FormData();
      formData.append("text", text);

      const res = await fetch("http://127.0.0.1:8000/analyze/", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.emotion) {
        setEmotion(data.emotion);
        setMessages((prev) => [
          ...prev,
          { sender: "user", text },
          { sender: "ai", text: `You seem ${data.emotion} 😊` },
        ]);
        playServerAudio();
      } else {
        setMessages((prev) => [
          ...prev,
          { sender: "user", text },
          { sender: "ai", text: "Error analyzing your message 😕" },
        ]);
      }
    } catch (error) {
      console.error("Text emotion error:", error);
      setMessages((prev) => [
        ...prev,
        { sender: "user", text },
        { sender: "ai", text: "Server not reachable 😕" },
      ]);
    }
  };

  const handleSend = () => {
    if (textInput.trim() === "") return;
    analyzeTextEmotion(textInput);
    setTextInput("");
  };

  // --------------------------
  // 🎥 Webcam & Emotion Capture
  // --------------------------
  useEffect(() => {
    const startWebcam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        const video = videoRef.current;
        video.srcObject = stream;

        video.onloadedmetadata = () => {
          video.play().catch((err) => console.warn("Autoplay blocked:", err));
        };

        const captureInterval = setInterval(() => {
          captureFrame();
        }, 10000);

        return () => clearInterval(captureInterval);
      } catch (err) {
        console.error("Camera error:", err);
      }
    };

    const captureFrame = async () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64Image = canvas.toDataURL("image/jpeg");

      try {
        const res = await fetch("http://127.0.0.1:8000/analyze_face", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: base64Image }),
        });

        const data = await res.json();
        if (data.emotion && data.emotion !== lastEmotion.current) {
          setEmotion(data.emotion);
          lastEmotion.current = data.emotion;
          playServerAudio();
        }
      } catch (err) {
        console.error("Face emotion error:", err);
      }
    };

    startWebcam();
  }, []);

  const playServerAudio = async () => {
    try {
      audioRef.current.src = "http://127.0.0.1:8000/audio-response.mp3";
      await audioRef.current.play();
    } catch (err) {
      console.warn("Playback blocked until user interacts:", err);
    }
  };

  // --------------------------
  // 🖼️ UI
  // --------------------------
  return (
    <div className="app-container">
      <h2>MindEase AI Chat 💬</h2>

      <div className="chat-box">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.sender}`}>
            {msg.text}
          </div>
        ))}
      </div>

      <div className="input-area">
        <textarea
          placeholder="Type your message..."
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
        ></textarea>
        <button onClick={handleSend}>Send</button>
      </div>

      <div className="emotion-display">
        <Avatar emotion={emotion} />
        <p>
          Detected Emotion:{" "}
          <strong>{emotion ? emotion : "Analyzing..."}</strong>
        </p>
      </div>

      {/* 📷 Live Webcam Preview */}
      <div className="webcam-container">
        <video ref={videoRef} autoPlay muted playsInline></video>
      </div>
    </div>
  );
}

export default App;
