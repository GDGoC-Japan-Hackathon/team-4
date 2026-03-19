'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Settings, BookMarked } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', icon: Home, key: 'home' as const },
  { href: '/notes', icon: BookMarked, key: 'notes' as const },
  { href: '/settings', icon: Settings, key: 'settings' as const },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const t = useTranslations('nav');
  const tNotes = useTranslations('notes');

  return (
    <nav
      aria-label="モバイル下部ナビゲーション"
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 backdrop-blur-sm md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-3 px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <li key={item.href} className="h-full">
              <Link
                href={item.href}
                className={cn(
                  'flex h-full min-h-[44px] w-full flex-col items-center justify-center gap-1 rounded-md text-[11px] font-medium transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="h-5 w-5" />
                <span>{item.key === 'notes' ? tNotes('title') : t(item.key)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
