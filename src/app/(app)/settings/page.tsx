import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bot, FileDown, FileUp, Lock, Terminal } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { getTranslations } from 'next-intl/server';

export default async function SettingsPage() {
  const t = await getTranslations('settings');
  return (
    <div className="container mx-auto max-w-3xl">
      <div className="mb-8">
        <h1 className="font-headline text-3xl font-bold tracking-tight md:text-4xl">
          {t('title')}
        </h1>
        <p className="mt-2 text-muted-foreground">{t('subtitle')}</p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot /> {t('aiSettings')}
            </CardTitle>
            <CardDescription>{t('aiSettingsDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <Terminal className="h-4 w-4" />
              <AlertTitle>{t('apiKeyRequired')}</AlertTitle>
              <AlertDescription>
                <div className="space-y-2">
                  <p>{t('apiKeyDesc')}</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>
                      <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                        Google AI Studio
                      </a>{' '}
                      {t('apiKeyStep1')}
                    </li>
                    <li>{t('apiKeyStep2')}</li>
                    <li>{t('apiKeyStep3')}</li>
                  </ol>
                  <pre className="mt-2 rounded-md bg-muted p-2 font-mono text-sm">
                    GEMINI_API_KEY="YOUR_API_KEY_HERE"
                  </pre>
                  <p>{t('apiKeyRestart')}</p>
                </div>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileDown /> {t('dataManagement')}
            </CardTitle>
            <CardDescription>{t('dataManagementDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-4">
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
