'use server';

import type { Conversation, Person } from '@/lib/types';
import { cookies } from 'next/headers';
import { generateTopicSuggestions, type GenerateTopicSuggestionsInput } from '@/ai/flows/generate-topic-suggestions';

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

export async function generateTopicSuggestionsAction(person: Person, conversations: Conversation[]) {
  const cookieStore = await cookies();
  const apiKey = cookieStore.get('gemini_api_key')?.value || process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return { error: 'Missing API key. Please set your Gemini API key in Settings.' };
  }

  process.env.GEMINI_API_KEY = apiKey;

  const input: GenerateTopicSuggestionsInput = {
    personName: person.name,
    pastConversations: conversations.map(c => ({
      date: c.date,
      summary: c.summary,
      topics: c.tags,
      sentiment: c.sentiment,
    })),
    currentDate: new Date().toISOString().split('T')[0],
  };

  try {
    const suggestionsResult = await generateTopicSuggestions(input);
    if (suggestionsResult?.suggestions) {
      return { suggestions: suggestionsResult.suggestions };
    }
    return { error: 'Failed to generate topic suggestions.' };
  } catch (e: any) {
    console.error('Error in generateTopicSuggestionsAction: ', e);
    return { error: e.message || 'An unexpected error occurred.' };
  }
}
