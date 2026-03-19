'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Home, Settings, BookMarked, Bell } from 'lucide-react';
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarFooter,
  SidebarContent,
} from '@/components/ui/sidebar';
import { Separator } from './ui/separator';
import { Button } from './ui/button';
import { getUnreadNotificationCount, NOTIFICATIONS_UPDATED_EVENT } from '@/lib/notifications';

export default function AppSidebar() {
  const pathname = usePathname();
  const t = useTranslations('nav');
  const tNotes = useTranslations('notes');
  const [mounted, setMounted] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    setMounted(true);
    const refresh = () => setUnreadCount(getUnreadNotificationCount());
    refresh();
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const menuItems = [
    { href: '/dashboard', label: t('home'), icon: Home },
    { href: '/notes', label: tNotes('title'), icon: BookMarked },
    { href: '/notifications', label: t('notifications'), icon: Bell },
    { href: '/settings', label: t('settings'), icon: Settings },
  ];

  return (
    <>
      <SidebarHeader>
        <div className="inline-flex items-center gap-2">
          <span className="font-headline text-lg font-semibold text-sidebar-foreground">
            ラリノ
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.label}>
              <Button
                variant={mounted && pathname.startsWith(item.href) ? 'secondary' : 'ghost'}
                className="h-10 w-full justify-start"
                asChild
              >
                <Link href={item.href}>
                  <item.icon className="mr-2 h-5 w-5" />
                  <span>{item.label}</span>
                  {item.href === '/notifications' && unreadCount > 0 && (
                    <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs text-primary-foreground">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </Link>
              </Button>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <Separator className="my-2 bg-sidebar-border" />
        <div className="p-2 text-sm text-sidebar-foreground/70">
          <p>&copy; 2026 Recall & Connect</p>
        </div>
      </SidebarFooter>
    </>
  );
}
