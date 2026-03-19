'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Home, Settings, BookMarked, Bell } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { getUnreadNotificationCount, NOTIFICATIONS_UPDATED_EVENT } from '@/lib/notifications';

const navItems = [
  { href: '/dashboard', icon: Home, key: 'home' as const },
  { href: '/notes', icon: BookMarked, key: 'notes' as const },
  { href: '/notifications', icon: Bell, key: 'notifications' as const },
  { href: '/settings', icon: Settings, key: 'settings' as const },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const t = useTranslations('nav');
  const tNotes = useTranslations('notes');
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const refresh = () => setUnreadCount(getUnreadNotificationCount());
    refresh();
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  return (
    <nav
      aria-label="モバイル下部ナビゲーション"
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 backdrop-blur-sm md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-4 px-2">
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
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {item.key === 'notifications' && unreadCount > 0 && (
                    <span className="absolute -right-2 -top-1 h-2.5 w-2.5 rounded-full bg-primary" />
                  )}
                </div>
                <span>{item.key === 'notes' ? tNotes('title') : t(item.key)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
