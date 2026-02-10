
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { UserProfile } from "../types";

// Use process.env.API_KEY directly when initializing the GoogleGenAI client
const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateChatResponse = async (
  message: string,
  history: { role: 'user' | 'model', parts: { text: string }[] }[],
  systemInstruction: string,
  isPremium: boolean = false,
  useSearch: boolean = false
) => {
  const ai = getAIClient();
  // Premium users get the Pro model for complex reasoning
  const model = isPremium ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview';
  
  const config: any = {
    systemInstruction,
  };

  // Only Pro users can use Search tools
  if (isPremium && useSearch) {
    config.tools = [{ googleSearch: {} }];
  }

  const chat = ai.chats.create({
    model,
    history,
    config
  });

  const response = await chat.sendMessage({ message });
  
  return {
    text: response.text,
    grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};

export const generateImage = async (
  prompt: string, 
  aspectRatio: "1:1" | "16:9" | "9:16" = "1:1",
  quality: "1K" | "4K" = "1K",
  isPremium: boolean = false
) => {
  const ai = getAIClient();
  
  const usePro = isPremium && quality === "4K";
  const model = usePro ? 'gemini-3-pro-image-preview' : 'gemini-2.5-flash-image';

  const response = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [{ text: prompt }]
    },
    config: {
      imageConfig: {
        aspectRatio,
        // @ts-ignore
        ...(usePro ? { imageSize: quality } : {})
      }
    }
  });

  for (const part of response.candidates?.[0]?.content.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  return null;
};

export const editImage = async (base64Image: string, prompt: string) => {
  const ai = getAIClient();
  const mimeType = base64Image.split(';')[0].split(':')[1];
  const data = base64Image.split(',')[1];

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data, mimeType } },
        { text: prompt }
      ]
    }
  });

  for (const part of response.candidates?.[0]?.content.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  return null;
};

export const generateSystemPrompt = (userProfile: UserProfile, state: 'GUEST' | 'LOGGED_IN' | 'PREMIUM', mode: 'chat' | 'mentor' = 'chat') => {
  const { name, language, preferences } = userProfile;
  const isPremium = state === 'PREMIUM';
  
  const toneGuide = {
    friendly: "warm, approachable, and uses emojis appropriately ✨.",
    professional: "polished, precise, and business-oriented.",
    technical: "rigorous, detailed, and focuses on underlying logic and code."
  };

  const basePrompt = `You are OMNIVA AI, a world-class AI super-agent.
  User Identity: ${name}.
  Response Language: ${language}.
  Intelligence Tier: ${isPremium ? 'PREMIUM (Full Unlocked)' : 'GUEST'}.
  Tone of voice: ${toneGuide[preferences.tone]}.
  Your primary objective is to provide elite assistance.`;

  if (mode === 'mentor') {
    return `${basePrompt}
    MISSION: Act as a high-level educational partner. Focus on conceptual depth and practical mastery.`;
  }

  return basePrompt;
};
