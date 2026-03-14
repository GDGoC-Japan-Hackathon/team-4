import { conversations, people } from '@/lib/data';
import ConversationList from '@/components/conversation-list';
import TopicSuggestionsCard from '@/components/topic-suggestions-card';
import AddConversationDialog from '@/components/add-conversation-dialog';
import { getTranslations } from 'next-intl/server';

export default async function DashboardPage() {
  const t = await getTranslations();
  const recentConversations = conversations
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const allPeople = people;

  return (
    <div className="container mx-auto max-w-5xl">
      <div className="mb-8 flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="font-headline text-3xl font-bold tracking-tight md:text-4xl">
            {t('dashboard.title')}
          </h1>
          <p className="text-muted-foreground">{t('dashboard.subtitle')}</p>
        </div>
        <AddConversationDialog people={allPeople} />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-4 font-headline text-2xl font-semibold">
            {t('dashboard.recentConversations')}
          </h2>
          <ConversationList conversations={recentConversations} people={allPeople} />
        </div>
        <div>
          <h2 className="mb-4 font-headline text-2xl font-semibold">
            {t('dashboard.aiSuggestions')}
          </h2>
          <TopicSuggestionsCard
            triggerText={t('ai.generate')}
            context="all"
          />
        </div>
      </div>
    </div>
  );
}
