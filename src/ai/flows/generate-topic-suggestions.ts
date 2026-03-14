'use server';
/**
 * @fileOverview This file implements a Genkit flow to analyze past conversations
 * with a specific person and suggest relevant topics for future discussions.
 *
 * - generateTopicSuggestions - A function that generates topic suggestions.
 * - GenerateTopicSuggestionsInput - The input type for the generateTopicSuggestions function.
 * - GenerateTopicSuggestionsOutput - The return type for the generateTopicSuggestions function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateTopicSuggestionsInputSchema = z.object({
  personName: z.string().describe('The name of the person for whom topic suggestions are needed.'),
  pastConversations: z.array(
    z.object({
      date: z.string().describe('The date of the conversation in YYYY-MM-DD format.'),
      summary: z.string().describe('A brief summary of the conversation content.'),
      topics: z.array(z.string()).describe('Key topics or tags identified in the conversation.'),
      sentiment: z.string().describe('The general sentiment of the conversation (e.g., positive, neutral, negative).'),
    })
  ).describe('An array of past conversation records with this person.'),
  currentDate: z.string().describe('The current date in YYYY-MM-DD format, used for timely suggestions.'),
});
export type GenerateTopicSuggestionsInput = z.infer<typeof GenerateTopicSuggestionsInputSchema>;

const GenerateTopicSuggestionsOutputSchema = z.object({
  suggestions: z.array(
    z.object({
      topic: z.string().describe('The suggested topic or conversation starter phrase.'),
      reason: z.string().describe('An explanation for why this topic is suggested, linked to past conversations or current context.'),
    })
  ).describe('An array of personalized topic suggestions for the next conversation.'),
});
export type GenerateTopicSuggestionsOutput = z.infer<typeof GenerateTopicSuggestionsOutputSchema>;

export async function generateTopicSuggestions(input: GenerateTopicSuggestionsInput): Promise<GenerateTopicSuggestionsOutput> {
  return generateTopicSuggestionsFlow(input);
}

const topicSuggestionPrompt = ai.definePrompt({
  name: 'topicSuggestionPrompt',
  input: { schema: GenerateTopicSuggestionsInputSchema },
  output: { schema: GenerateTopicSuggestionsOutputSchema },
  prompt: `You are an expert conversation analyst and social coach. Your goal is to help a user maintain engaging and personalized conversations with others.

Analyze the provided past conversation history with '{{{personName}}}' and the current date '{{{currentDate}}}'. Based on this analysis, propose relevant and personalized topics for the user's next discussion with '{{{personName}}}'.

Consider the following when generating suggestions:
- Follow-up questions on previously discussed topics, especially if they seemed unresolved or open-ended.
- Topics that '{{{personName}}}' showed strong interest or sentiment in.
- Topics discussed frequently, which might indicate a core interest.
- Topics that haven't been touched upon recently but are relevant to '{{{personName}}}'s interests or past life events.
- Suggestions that link past discussions to current events or recent developments if applicable (though focus primarily on the provided conversation data).

Here is the past conversation history with '{{{personName}}}':
{{#each pastConversations}}
Date: {{{date}}}
Summary: {{{summary}}}
Topics: {{#each topics}}- {{{this}}}{{/each}}
Sentiment: {{{sentiment}}}
---
{{/each}}

Based on this, provide 3-5 distinct and thoughtful conversation topic suggestions. Each suggestion should include a 'topic' (the phrase or question) and a 'reason' explaining the rationale behind it.`,
});

const generateTopicSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateTopicSuggestionsFlow',
    inputSchema: GenerateTopicSuggestionsInputSchema,
    outputSchema: GenerateTopicSuggestionsOutputSchema,
  },
  async (input) => {
    const { output } = await topicSuggestionPrompt(input);
    return output!;
  }
);
