import React, { useEffect, useRef, useState } from "react";
import { analyzeEmotion } from "../api";

const Recorder = ({ onEmotionDetected }) => {
  const videoRef = useRef(null);
  const [recording, setRecording] = useState(false);
  const [intervalId, setIntervalId] = useState(null);

  useEffect(() => {
    if (recording) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then((stream) => {
          videoRef.current.srcObject = stream;
          videoRef.current.play();

          const id = setInterval(() => captureFrame(stream), 6000);
          setIntervalId(id);
        });
    } else {
      clearInterval(intervalId);
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    }
  }, [recording]);

  const captureFrame = async (stream) => {
    const track = stream.getVideoTracks()[0];
    const imageCapture = new ImageCapture(track);
    const blob = await imageCapture.takePhoto();

    const formData = new FormData();
    formData.append("image", blob);

    const result = await analyzeEmotion(formData);
    onEmotionDetected(result.emotion);
  };

  return (
    <div className="recorder">
      <video ref={videoRef} width="300" height="200" style={{ borderRadius: "10px" }} />
      <div className="controls">
        <button onClick={() => setRecording(!recording)}>
          {recording ? "Stop Camera" : "Start Camera"}
        </button>
      </div>
    </div>
  );
};

export default Recorder;
