import React from "react";
import { animate } from "animejs";

function Avatar({ emotion }) {
  const [recording, setRecording] = React.useState(false);
  const mediaRecorderRef = React.useRef(null);
  const audioChunksRef = React.useRef([]);

  // 🌀 Animate avatar when emotion changes
  React.useEffect(() => {
    animate(".avatar", {
      scale: emotion ? 1.1 : 1,
      duration: 700,
      easing: "easeInOutSine",
      direction: "alternate",
      loop: true,
    });
  }, [emotion]);

  // 🧠 Avatar emotion display
  const getAvatarEmoji = () => {
    switch (emotion) {
      case "happy": return "😄";
      case "sad": return "😢";
      case "angry": return "😠";
      case "neutral": return "😐";
      default: return "🙂";
    }
  };

  // 🎤 Start recording
  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert("Your browser does not support microphone access.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        console.log("🎧 Recording complete:", audioBlob);
        // TODO: send audioBlob to backend here via axios
      };

      mediaRecorder.start();
      setRecording(true);
      console.log("🎤 Recording started...");
    } catch (err) {
      console.error("Microphone error:", err);
      alert("Failed to access microphone. Please allow permission or use HTTPS.");
    }
  };

  // 🛑 Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      setRecording(false);
      console.log("🛑 Recording stopped");
    }
  };

  return (
    <div className="avatar-container" style={{ textAlign: "center" }}>
      <div className="avatar">
        <div className="avatar-emoji" style={{ fontSize: "100px" }}>
          {getAvatarEmoji()}
        </div>
      </div>

      <div style={{ marginTop: "20px" }}>
        {!recording ? (
          <button onClick={startRecording}>🎙️ Start Recording</button>
        ) : (
          <button onClick={stopRecording}>🛑 Stop Recording</button>
        )}
      </div>
    </div>
  );
}

export default Avatar;
