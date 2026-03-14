'use client';

import { useState } from 'react';
import { Lightbulb, Loader2, AlertTriangle, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { generateTopicSuggestionsAction } from '@/app/actions';
import type { Conversation, Person } from '@/lib/types';
import { people, conversations } from '@/lib/data';

type TopicSuggestion = {
  topic: string;
  reason: string;
};

type TopicSuggestionsCardProps = {
  person?: Person;
  triggerText: string;
  context: 'person' | 'all';
};

export default function TopicSuggestionsCard({
  person,
  triggerText,
  context,
}: TopicSuggestionsCardProps) {
  const [suggestions, setSuggestions] = useState<TopicSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateSuggestions = async () => {
    setIsLoading(true);
    setError(null);
    setSuggestions([]);

    let targetPerson: Person | undefined = person;
    let relevantConversations: Conversation[] = [];

    if (context === 'all') {
      // Simple logic: pick the person with the oldest last conversation
      const lastConvoDates: { [key: string]: string } = {};
      conversations.forEach(convo => {
        if (!lastConvoDates[convo.personId] || new Date(convo.date) > new Date(lastConvoDates[convo.personId])) {
          lastConvoDates[convo.personId] = convo.date;
        }
      });
      const sortedPeople = Object.keys(lastConvoDates).sort((a,b) => new Date(lastConvoDates[a]).getTime() - new Date(lastConvoDates[b]).getTime());

      if(sortedPeople.length > 0) {
        targetPerson = people.find(p => p.id === sortedPeople[0]);
      } else if (people.length > 0) {
        targetPerson = people[0]; // fallback
      }
    }

    if (targetPerson) {
      relevantConversations = conversations.filter(
        (c) => c.personId === targetPerson?.id
      );
    } else {
        setError("Could not determine a person for suggestions.");
        setIsLoading(false);
        return;
    }

    const result = await generateTopicSuggestionsAction(
      targetPerson,
      relevantConversations
    );

    if (result.error) {
      if (result.error.includes('API key')) {
        setError('Missing Gemini API key. Please add it in the Settings page to enable AI features.');
      } else {
        setError(result.error);
      }
    } else if (result.suggestions) {
      setSuggestions(result.suggestions);
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-lg">
          <Sparkles className="h-5 w-5 text-accent" />
          AI Topic Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading && (
          <div className="flex items-center justify-center p-6">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}
        {error && (
          <div className="flex flex-col items-center justify-center p-4 text-center text-destructive">
            <AlertTriangle className="h-8 w-8" />
            <p className="mt-2 font-semibold">An error occurred</p>
            <p className="text-sm">{error}</p>
          </div>
        )}
        {!isLoading && !error && suggestions.length > 0 && (
          <div className="space-y-4">
            {suggestions.map((suggestion, index) => (
              <div key={index} className="rounded-lg border bg-background p-4">
                <p className="font-semibold flex items-start gap-2">
                    <Lightbulb className="h-5 w-5 text-yellow-500 mt-0.5 shrink-0" />
                    <span>{suggestion.topic}</span>
                </p>
                <p className="mt-1 text-sm text-muted-foreground pl-7">
                  {suggestion.reason}
                </p>
              </div>
            ))}
          </div>
        )}
        {!isLoading && !error && suggestions.length === 0 && (
          <div className="text-center text-muted-foreground p-4">
            <p>Click the button to generate conversation ideas.</p>
          </div>
        )}
        <Button onClick={handleGenerateSuggestions} disabled={isLoading} className="w-full bg-accent hover:bg-accent/90">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            triggerText
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
