import React from "react";

function EmotionDisplay({ emotion, confidence, message }) {
  return (
    <div className="emotion-box">
      <h3>Emotion: {emotion}</h3>
      <p>Confidence: {(confidence * 100).toFixed(1)}%</p>
      <p>{message}</p>
    </div>
  );
}

export default EmotionDisplay;
