import Link from 'next/link';
import { ArrowLeft, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import ApiKeyForm from '@/components/api-key-form';
import { getApiKeyStatusAction } from '@/app/actions';

export default async function AiSettingsPage() {
  const hasKey = await getApiKeyStatusAction();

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
            <Bot className="h-4 w-4" />
            AI設定
          </CardTitle>
          <CardDescription>Gemini APIキーを設定します</CardDescription>
        </CardHeader>
        <CardContent>
          <ApiKeyForm hasKey={hasKey} />
        </CardContent>
      </Card>
    </div>
  );
}
