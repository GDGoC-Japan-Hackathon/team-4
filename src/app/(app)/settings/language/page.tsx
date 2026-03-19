import Link from 'next/link';
import { ArrowLeft, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import LocaleSwitcher from '@/components/locale-switcher';
import { getLocale } from 'next-intl/server';
import type { Locale } from '@/lib/locales';

export default async function LanguageSettingsPage() {
  const locale = (await getLocale()) as Locale;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      <Button asChild variant="ghost" className="px-0">
        <Link href="/settings">
          <ArrowLeft className="mr-2 h-4 w-4" />
          設定に戻る
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            言語設定
          </CardTitle>
          <CardDescription>表示言語を変更します</CardDescription>
        </CardHeader>
        <CardContent>
          <LocaleSwitcher currentLocale={locale} />
        </CardContent>
      </Card>
    </div>
  );
}
