import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

export function createAi(apiKey?: string) {
  return genkit({
    plugins: [googleAI({ apiKey: apiKey || process.env.GEMINI_API_KEY })],
    model: 'googleai/gemini-2.0-flash',
  });
}

export const ai = createAi();
