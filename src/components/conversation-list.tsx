import type { Conversation, Person } from '@/lib/types';
import ConversationCard from './conversation-card';

type ConversationListProps = {
  conversations: Conversation[];
  people: Person[];
};

export default function ConversationList({ conversations, people }: ConversationListProps) {
  const peopleMap = new Map(people.map((p) => [p.id, p]));

  return (
    <div className="space-y-4">
      {conversations.map((conversation) => {
        const person = peopleMap.get(conversation.personId);
        if (!person) return null;
        return (
          <ConversationCard
            key={conversation.id}
            conversation={conversation}
            person={person}
          />
        );
      })}
       {conversations.length === 0 && (
        <div className="text-center text-muted-foreground py-10">
          <p>No conversations found.</p>
        </div>
      )}
    </div>
  );
}
