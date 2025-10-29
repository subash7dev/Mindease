import axios from "axios";

const API_URL = "http://localhost:8000/analyze/";

export const analyzeEmotion = async (formData) => {
  const res = await axios.post(API_URL, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};
