
import { GoogleGenAI, Type } from "@google/genai";
import { Proclamation } from "../types";

// @fix: Initialize GoogleGenAI with process.env.API_KEY directly as per the coding guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getConquestProclamation = async (countryName: string, totalCount: number): Promise<Proclamation> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `User just 'conquered' (visited) ${countryName}. This is their ${totalCount}-th territory. Write a short, grand, and witty 'Conquest Proclamation' in Chinese. Keep it under 50 words.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            message: { type: Type.STRING }
          },
          required: ["title", "message"]
        }
      }
    });

    // @fix: Access the .text property directly. We check for existence before parsing.
    const text = response.text;
    if (!text) {
      throw new Error("Empty response from AI");
    }
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      title: `征服：${countryName}`,
      message: `插上胜利的旗帜！这是你探索世界的又一座里程碑。`
    };
  }
};
