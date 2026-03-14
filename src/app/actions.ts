'use server';

import type { Conversation, Person } from '@/lib/types';
import { cookies } from 'next/headers';
import { GoogleGenAI, Type } from '@google/genai';

export async function saveApiKeyAction(key: string) {
  const cookieStore = await cookies();
  if (key) {
    cookieStore.set('gemini_api_key', key, { path: '/', maxAge: 60 * 60 * 24 * 365, httpOnly: true, sameSite: 'lax' });
  } else {
    cookieStore.delete('gemini_api_key');
  }
}

export async function getApiKeyStatusAction(): Promise<boolean> {
  const cookieStore = await cookies();
  return !!cookieStore.get('gemini_api_key')?.value;
}

export async function translateTextAction(text: string, locale: string) {
  const cookieStore = await cookies();
  const apiKey = cookieStore.get('gemini_api_key')?.value || process.env.GEMINI_API_KEY;

  if (!apiKey) return { error: 'Missing API key.' };

  const languageMap: Record<string, string> = { ja: '日本語', zh: '中文', ko: '한국어' };
  const language = languageMap[locale] ?? '日本語';

  const ai = new GoogleGenAI({ apiKey });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Translate the following text to ${language}. Output only the translated text, nothing else.\n\n${text}`,
    });
    return { text: response.text?.trim() ?? '' };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function generateTopicSuggestionsAction(person: Person, conversations: Conversation[], locale = 'ja') {
  const cookieStore = await cookies();
  const apiKey = cookieStore.get('gemini_api_key')?.value || process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return { error: 'Missing API key. Please set your Gemini API key in Settings.' };
  }

  const ai = new GoogleGenAI({ apiKey });

  const languageMap: Record<string, string> = { ja: '日本語', zh: '中文', ko: '한국어' };
  const language = languageMap[locale] ?? '日本語';

  const conversationHistory = conversations.map(c =>
    `Date: ${c.date}\nSummary: ${c.summary}\nTopics: ${c.tags.join(', ')}\nSentiment: ${c.sentiment}`
  ).join('\n---\n');

  const prompt = `You are an expert conversation analyst and social coach.
Analyze the past conversation history with "${person.name}" and suggest 3-5 personalized topics for the next conversation.
Respond entirely in ${language}. Both the topic and reason must be written in ${language}.

Past conversations:
${conversationHistory}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  topic: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
                required: ['topic', 'reason'],
              },
            },
          },
          required: ['suggestions'],
        },
      },
    });

    const parsed = JSON.parse(response.text ?? '{}');
    return { suggestions: parsed.suggestions ?? [] };
  } catch (e: any) {
    console.error('Error in generateTopicSuggestionsAction: ', e);
    return { error: e.message || 'An unexpected error occurred.' };
  }
}
