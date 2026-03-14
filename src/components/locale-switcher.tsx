'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { locales, type Locale } from '@/lib/locales';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const localeLabels: Record<Locale, string> = {
  ja: '日本語',
  zh: '中文',
  ko: '한국어',
};

export default function LocaleSwitcher({ currentLocale }: { currentLocale: Locale }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleChange = (locale: string) => {
    document.cookie = `locale=${locale};path=/;max-age=31536000`;
    startTransition(() => router.refresh());
  };

  return (
    <Select value={currentLocale} onValueChange={handleChange} disabled={isPending}>
      <SelectTrigger className="w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {locales.map((locale) => (
          <SelectItem key={locale} value={locale}>
            {localeLabels[locale]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
