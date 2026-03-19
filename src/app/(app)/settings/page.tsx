import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Bot, ChevronRight, FileDown, Globe, Lock, RotateCcw, User, Users } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

export default async function SettingsPage() {
  const t = await getTranslations('settings');

  const sections = [
    {
      href: '/settings/profile',
      icon: User,
      title: 'ユーザー設定',
      description: '名前や表示情報を設定します',
    },
    {
      href: '/settings/ai',
      icon: Bot,
      title: t('aiSettings'),
      description: t('aiSettingsDesc'),
    },
    {
      href: '/settings/ai-personas',
      icon: Bot,
      title: 'AI Personas',
      description: t('aiPersonasDesc'),
    },
    {
      href: '/settings/language',
      icon: Globe,
      title: t('languageSettings'),
      description: t('languageSettingsDesc'),
    },
    {
      href: '/settings/data',
      icon: FileDown,
      title: t('dataManagement'),
      description: t('dataManagementDesc'),
    },
    {
      href: '/settings/hidden-people',
      icon: Users,
      title: '非表示にした人物',
      description: '間違えて追加した人物の再表示や削除を行います',
    },
    {
      href: '/settings/reset',
      icon: RotateCcw,
      title: 'Reset Data',
      description: 'すべてのデータを初期化して最初からやり直します',
    },
    {
      href: '/settings/privacy',
      icon: Lock,
      title: t('privacy'),
      description: t('privacyDesc'),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-6">
        <h1 className="font-headline text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
          {t('title')}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t('subtitle')}</p>
      </div>

      <div className="grid gap-3">
        {sections.map((section) => (
          <Link key={section.href} href={section.href} className="block">
            <Card className="transition-colors hover:bg-accent/40">
              <CardHeader>
                <CardTitle className="flex items-center justify-between gap-3 text-base">
                  <span className="flex items-center gap-2">
                    <section.icon className="h-4 w-4" />
                    {section.title}
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </CardTitle>
                <CardDescription>{section.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
