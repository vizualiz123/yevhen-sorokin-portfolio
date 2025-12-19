
import { GoogleGenAI, Type } from "@google/genai";
import { AspectRatio } from "../types";

const parseDataUri = (dataUri: string) => {
  if (!dataUri || !dataUri.startsWith('data:')) {
    throw new Error("AI analysis supports uploaded files (Data URI).");
  }
  const parts = dataUri.split(';base64,');
  if (parts.length !== 2) throw new Error("Invalid Data URI.");
  return { mimeType: parts[0].split(':')[1], data: parts[1] };
};

export const generateAIImage = async (prompt: string, aspectRatio: AspectRatio): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: prompt }] },
    config: { imageConfig: { aspectRatio: aspectRatio } },
  });
  const candidates = response.candidates;
  if (!candidates || candidates.length === 0) throw new Error('No candidates.');
  for (const part of candidates[0].content.parts) {
    if (part.inlineData) return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
  }
  throw new Error('No image returned.');
};

export const generateTagsFromAsset = async (base64DataList: string[], description: string): Promise<string[]> => {
  if (!base64DataList?.length) return [];
  const parts: any[] = [];
  base64DataList.slice(0, 5).forEach(uri => {
    try {
      const { mimeType, data } = parseDataUri(uri);
      if (!mimeType.startsWith('video/')) parts.push({ inlineData: { mimeType, data } });
    } catch (e) {}
  });
  if (!parts.length) return [];
  parts.push({ text: `Analyze context: "${description}". Generate 6-8 factual tags. JSON array.` });
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
    config: { responseMimeType: "application/json", responseSchema: { type: Type.ARRAY, items: { type: Type.STRING } } }
  });
  return JSON.parse(response.text || "[]");
};

export const generateStoryFromAsset = async (base64Data: string, type: 'narrative' | 'factual' | 'title' = 'factual'): Promise<string> => {
  if (!base64Data) throw new Error("No data");
  const { mimeType, data } = parseDataUri(base64Data);
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  let prompt = "";
  if (type === 'narrative') prompt = "Create a creative, artistic narrative story about this work. Artistic style. Max 80 words.";
  else if (type === 'title') prompt = "Generate a very short, punchy title for this specific image or asset. Maximum 5 words. Return only the title text.";
  else prompt = "Provide a factual, technical description of exactly what is seen. Detail the lighting, textures, objects and composition. Be objective. Max 50 words.";

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { mimeType, data } },
        { text: prompt }
      ]
    }
  });
  return response.text?.trim() || '';
};
