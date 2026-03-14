'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { saveApiKeyAction, getApiKeyStatusAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { ExternalLink } from 'lucide-react';

export default function ApiKeyForm({ hasKey }: { hasKey: boolean }) {
  const t = useTranslations('settings');
  const { toast } = useToast();
  const [value, setValue] = useState('');
  const [isSet, setIsSet] = useState(hasKey);
  const [isPending, setIsPending] = useState(false);

  const handleSave = async () => {
    if (!value.trim()) return;
    setIsPending(true);
    try {
      await saveApiKeyAction(value.trim());
      // 確認のため、すぐに状態をチェック
      const isSet = await getApiKeyStatusAction();
      setIsSet(isSet);
      setValue('');
      toast({ title: t('apiKeySaved') });
    } catch (e) {
      console.error('Error saving API key:', e);
      toast({ title: 'Error', description: 'Failed to save API key' });
    } finally {
      setIsPending(false);
    }
  };

  const handleClear = async () => {
    setIsPending(true);
    await saveApiKeyAction('');
    setIsSet(false);
    setIsPending(false);
    toast({ title: t('apiKeyCleared') });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Badge variant={isSet ? 'default' : 'secondary'}>
          {isSet ? t('apiKeySet') : t('apiKeyNotSet')}
        </Badge>
        <a
          href="https://aistudio.google.com/app/apikey"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground underline hover:text-foreground"
        >
          {t('apiKeyGetLink')}
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
      <div className="flex gap-2">
        <Label htmlFor="api-key" className="sr-only">{t('apiKeyLabel')}</Label>
        <Input
          id="api-key"
          type="password"
          placeholder={isSet ? '••••••••••••••••' : t('apiKeyPlaceholder')}
          value={value}
          onChange={e => setValue(e.target.value)}
          className="flex-1"
        />
        <Button onClick={handleSave} disabled={isPending || !value.trim()}>
          {t('apiKeySave')}
        </Button>
        {isSet && (
          <Button variant="outline" onClick={handleClear} disabled={isPending}>
            {t('apiKeyClear')}
          </Button>
        )}
      </div>
    </div>
  );
}
