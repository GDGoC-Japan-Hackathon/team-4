'use server';

import { generateTopicSuggestions } from '@/ai/flows/generate-topic-suggestions';
import type { Conversation, Person } from '@/lib/types';
import { z } from 'zod';
import {ai} from '@/ai/genkit'

const ActionError = z.object({
    error: z.string(),
});

export async function generateTopicSuggestionsAction(person: Person, conversations: Conversation[]) {
    const suggestionsResult = await ai.run('generateTopicSuggestionsFlow', {
        personName: person.name,
        pastConversations: conversations.map(c => ({
            date: c.date,
            summary: c.summary,
            topics: c.tags,
            sentiment: c.sentiment,
        })),
        currentDate: new Date().toISOString().split('T')[0],
    });

    if (!suggestionsResult.output) {
        return { error: 'Failed to generate topic suggestions.' };
    }
    
    return { suggestions: suggestionsResult.output.suggestions };
}
