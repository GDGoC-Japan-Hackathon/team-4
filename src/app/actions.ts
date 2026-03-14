'use server';

import { generateTopicSuggestions, type GenerateTopicSuggestionsInput } from '@/ai/flows/generate-topic-suggestions';
import type { Conversation, Person } from '@/lib/types';
import { z } from 'zod';

const ActionError = z.object({
    error: z.string(),
});

export async function generateTopicSuggestionsAction(person: Person, conversations: Conversation[]) {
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
        console.error("Error in generateTopicSuggestionsAction: ", e);
        return { error: e.message || 'An unexpected error occurred.' };
    }
}
