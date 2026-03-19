import Link from 'next/link';
import { ArrowLeft, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getTranslations } from 'next-intl/server';

export default async function PrivacySettingsPage() {
  const t = await getTranslations('settings');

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
            <Lock className="h-4 w-4" />
            {t('privacy')}
          </CardTitle>
          <CardDescription>{t('privacyDesc')}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{t('privacyText')}</p>
        </CardContent>
      </Card>
    </div>
  );
}
