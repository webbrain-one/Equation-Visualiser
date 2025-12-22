
import { GoogleGenAI } from "@google/genai";
import { PhysicsParams } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getStefanBoltzmannInsight = async (params: PhysicsParams): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `As a theoretical physicist, provide a concise (max 3 sentences) insight about an object with Temperature: ${params.temperature}K, Surface Area: ${params.area}m², and Emissivity: ${params.emissivity}. Explain how the Stefan-Boltzmann law dictates its radiant power and what that means for its energy loss to the surroundings.`,
      config: {
        temperature: 0.7,
        topP: 0.9,
      }
    });
    return response.text || "The Stefan-Boltzmann law describes the total power radiated per unit surface area of a black body as proportional to the fourth power of the thermodynamic temperature.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The relationship between temperature and power is non-linear; even small increases in temperature result in massive jumps in radiant output due to the T⁴ factor.";
  }
};
