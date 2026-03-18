import { SidebarTrigger } from '@/components/ui/sidebar';
import LocaleSwitcher from '@/components/locale-switcher';
import { getLocale } from 'next-intl/server';
import type { Locale } from '@/lib/locales';

export default async function PageHeader() {
  const locale = (await getLocale()) as Locale;
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b bg-background/95 px-4 backdrop-blur md:h-16 md:px-6">
      <SidebarTrigger className="h-9 w-9 md:hidden" />
      <div className="text-sm font-semibold text-muted-foreground md:hidden">narrAI</div>
      <div className="ml-auto">
        <LocaleSwitcher currentLocale={locale} />
      </div>
    </header>
  );
}
