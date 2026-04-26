import { GoogleGenAI } from "@google/genai";

let client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  if (!client) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not set");
    }
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return client;
}

// gemini-2.5-flash: 10 RPM, 250K TPM, 250 RPD (free tier — best daily quota)
// Higher quality than flash-lite, fits our needs well
export const AI_MODEL = "gemini-2.5-flash";
