import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AIPersonasManager from '@/components/ai-personas-manager';

export default async function AiPersonasSettingsPage() {
  const t = await getTranslations('settings');

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/settings">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t('backToSettings')}
          </Link>
        </Button>
      </div>

      <div className="rounded-xl border bg-card p-4 sm:p-6">
        <div className="mb-4">
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl">
            <Bot className="h-6 w-6" />
            {t('aiPersonasTitle')}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('aiPersonasDesc')}</p>
        </div>
        <AIPersonasManager showHeader={false} />
      </div>
    </div>
  );
}
