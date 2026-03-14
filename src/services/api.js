import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const fetchOrderAnalysis = async (audioBlob) => {
  try {
    const formData = new FormData();
    formData.append("audio", audioBlob, "recording.webm");

    const response = await axios.post(`${API_URL}/analyze-audio`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data.result;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};