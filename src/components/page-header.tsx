import { SidebarTrigger } from '@/components/ui/sidebar';
import LocaleSwitcher from '@/components/locale-switcher';
import { getLocale } from 'next-intl/server';
import type { Locale } from '@/lib/locales';

export default async function PageHeader() {
  const locale = (await getLocale()) as Locale;
  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:h-16 sm:px-6">
      <SidebarTrigger className="md:hidden" />
      <div className="ml-auto">
        <LocaleSwitcher currentLocale={locale} />
      </div>
    </header>
  );
}
