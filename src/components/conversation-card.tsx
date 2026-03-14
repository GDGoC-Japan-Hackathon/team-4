'use client';

import Link from 'next/link';
import type { Conversation, Person } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format, parseISO } from 'date-fns';
import { MessageSquare, Smile, Meh, Frown, Languages, Loader2 } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useState } from 'react';
import { translateTextAction } from '@/app/actions';

const emotionIcons = {
  positive: <Smile className="h-4 w-4 text-green-500" />,
  neutral: <Meh className="h-4 w-4 text-yellow-500" />,
  negative: <Frown className="h-4 w-4 text-red-500" />,
};

type ConversationCardProps = {
  conversation: Conversation;
  person: Person;
};

export default function ConversationCard({ conversation, person }: ConversationCardProps) {
  const t = useTranslations('conversation');
  const locale = useLocale();
  const formattedDate = format(parseISO(conversation.date), 'MMMM d, yyyy');
  const [summary, setSummary] = useState(conversation.summary);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translated, setTranslated] = useState(false);

  const handleTranslate = async () => {
    if (translated) {
      setSummary(conversation.summary);
      setTranslated(false);
      return;
    }
    setIsTranslating(true);
    const result = await translateTextAction(conversation.summary, locale);
    if (result.text) {
      setSummary(result.text);
      setTranslated(true);
    }
    setIsTranslating(false);
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={person.avatarUrl} alt={person.name} />
              <AvatarFallback>{person.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="font-headline text-lg">
                <Link href={`/people/${person.id}`} className="hover:underline">
                  {person.name}
                </Link>
              </CardTitle>
              <CardDescription>{formattedDate}</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground" title={conversation.emotion}>
            {emotionIcons[conversation.emotion]}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-sm flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-muted-foreground" />
              {t('summary')}
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleTranslate}
              disabled={isTranslating}
              className="h-7 gap-1 text-xs text-muted-foreground"
            >
              {isTranslating
                ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                : <Languages className="h-3.5 w-3.5" />
              }
              {translated ? t('showOriginal') : t('translate')}
            </Button>
          </div>
          <p className="text-muted-foreground">{summary}</p>
        </div>
      </CardContent>
      <CardFooter>
        <div className="flex flex-wrap gap-2">
          {conversation.tags.map((tag) => (
            <Badge key={tag} variant="secondary">{tag}</Badge>
          ))}
        </div>
      </CardFooter>
    </Card>
  );
}
