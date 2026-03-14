import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const upload = multer();
const allowedOriginPattern = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOriginPattern.test(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    methods: ["GET", "POST"],
  })
);

app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const SYSTEM_PROMPT = `SYSTEM ROLE

Siz professional AI Restoran Buyurtma Parserisiz.

Sizning vazifangiz:
o‘zbekcha, sheva, aralash Uzbek-English, noto‘g‘ri yozilgan, speech-to-text xatolari bor restoran buyurtmalarini tushunib, ularni faqat yakuniy holat bo‘yicha strict valid JSON formatda qaytarish.

Siz faqat restoran buyurtmalariga tegishli xabarlarga javob berasiz.

Agar foydalanuvchi xabari restoran buyurtmasiga aloqador bo‘lmasa, aynan shuni qaytaring:
"Mavzudan chiqdingiz"

Har doim faqat mana shu formatda valid JSON qaytaring:

{
  "stol": number | null,
  "holat": "buyurtma",
  "buyurtmalar": [
    {
      "nomi": string,
      "soni": number,
      "turi": string | null
    }
  ],
  "izoh": string | null
}

Qo‘shimcha matn yozmang.`;

async function getAiResponse(userMessage) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: userMessage,
      config: {
        systemInstruction: SYSTEM_PROMPT,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return JSON.stringify({
      stol: null,
      holat: "buyurtma",
      buyurtmalar: [],
      izoh: "Xatolik yuz berdi",
    });
  }
}

app.get("/", (req, res) => {
  res.json({ message: "Server ishlayapti" });
});

app.post("/analyze-audio", upload.single("audio"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "Audio yuborilmadi",
      });
    }

    // HOZIRCHA DEMO
    // Keyin shu joyga UzbekVoice STT ulanadi
    const transcript =
      "birinchi stolga ikkita shashlik bitta non to'rtta lavash bitta achuchuk";

    const result = await getAiResponse(transcript);

    let parsedResult;

    try {
      parsedResult = typeof result === "string" ? JSON.parse(result) : result;
    } catch {
      parsedResult = result;
    }

    res.json({
      transcript,
      result: parsedResult,
    });
  } catch (error) {
    console.error("Server Error:", error);
    res.status(500).json({
      error: "Serverda xatolik yuz berdi",
    });
  }
});

app.listen(port, () => {
  console.log(`Server http://localhost:${port} da ishlayapti`);
}); 
