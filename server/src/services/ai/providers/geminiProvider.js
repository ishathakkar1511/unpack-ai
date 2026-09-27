import { GoogleGenerativeAI } from '@google/generative-ai';

const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function callGemini(systemPrompt, userPrompt) {
  const model = client.getGenerativeModel({
    model: process.env.GEMINI_MODEL || 'gemini-3.0-flash',
    systemInstruction: systemPrompt,
  });

  const result = await model.generateContent(userPrompt);
  return result.response.text();
}
