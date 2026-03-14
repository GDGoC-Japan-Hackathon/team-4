import { notFound } from 'next/navigation';
import { people, conversations } from '@/lib/data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import ConversationList from '@/components/conversation-list';
import TopicSuggestionsCard from '@/components/topic-suggestions-card';

export default function PersonDetailPage({ params }: { params: { id: string } }) {
  const person = people.find((p) => p.id === params.id);
  
  if (!person) {
    notFound();
  }

  const personConversations = conversations
    .filter((c) => c.personId === person.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="container mx-auto max-w-5xl">
      <div className="mb-8 flex items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={person.avatarUrl} alt={person.name} />
          <AvatarFallback>{person.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight md:text-4xl">
            {person.name}
          </h1>
          <p className="text-muted-foreground">
            Your conversation history and suggestions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-4 font-headline text-2xl font-semibold">
            Conversation History
          </h2>
          <ConversationList conversations={personConversations} people={[person]} />
        </div>
        <div>
          <h2 className="mb-4 font-headline text-2xl font-semibold">
            AI Suggestions for {person.name}
          </h2>
          <TopicSuggestionsCard
            person={person}
            triggerText={`Suggest topics for ${person.name}`}
            context="person"
          />
        </div>
      </div>
    </div>
  );
}

export async function generateStaticParams() {
    return people.map((person) => ({
        id: person.id,
    }));
}
