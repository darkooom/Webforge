import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;

export async function chat(systemPrompt, userPrompt, model = 'gemini-1.5-pro') {
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not set.\n' +
      'Set it via environment variable or add it to your .env file:\n' +
      '  GEMINI_API_KEY=...\n' +
      'Get your key at: https://aistudio.google.com/app/apikey'
    );
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  const genModel = genAI.getGenerativeModel({ model });
  const result = await genModel.generateContent(`${systemPrompt}\n\n${userPrompt}`);
  return result.response.text();
}
