import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Bot, FileDown, FileUp, Globe, Lock, User, Users } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import { getApiKeyStatusAction } from '@/app/actions';
import ApiKeyForm from '@/components/api-key-form';
import UserNameForm from '@/components/user-name-form';
import ResetDataForm from '@/components/reset-data-form';
import HiddenPeopleManager from '@/components/hidden-people-manager';
import LocaleSwitcher from '@/components/locale-switcher';
import type { Locale } from '@/lib/locales';

export default async function SettingsPage() {
  const t = await getTranslations('settings');
  const hasKey = await getApiKeyStatusAction();
  const locale = (await getLocale()) as Locale;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-6">
        <h1 className="font-headline text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
          {t('title')}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t('subtitle')}</p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User /> User Settings
            </CardTitle>
            <CardDescription>Set your name for AI recognition</CardDescription>
          </CardHeader>
          <CardContent>
            <UserNameForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot /> {t('aiSettings')}
            </CardTitle>
            <CardDescription>{t('aiSettingsDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <ApiKeyForm hasKey={hasKey} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot /> AI Personas
            </CardTitle>
            <CardDescription>{t('aiPersonasDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/settings/ai-personas">{t('aiPersonasManage')}</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe /> {t('languageSettings')}
            </CardTitle>
            <CardDescription>{t('languageSettingsDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <LocaleSwitcher currentLocale={locale} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileDown /> {t('dataManagement')}
            </CardTitle>
            <CardDescription>{t('dataManagementDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row">
            <Button variant="outline" disabled>
              <FileDown className="mr-2 h-4 w-4" /> {t('exportData')}
            </Button>
            <Button variant="outline" disabled>
              <FileUp className="mr-2 h-4 w-4" /> {t('importData')}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reset Data</CardTitle>
            <CardDescription>Start fresh by clearing all data</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">
              If you encounter errors or want to start over, you can reset all data including diary posts, notes, and settings.
            </p>
            <ResetDataForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users /> 非表示にした人物
            </CardTitle>
            <CardDescription>間違えて追加した人物の再表示や削除を行います</CardDescription>
          </CardHeader>
          <CardContent>
            <HiddenPeopleManager />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock /> {t('privacy')}
            </CardTitle>
            <CardDescription>{t('privacyDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{t('privacyText')}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
