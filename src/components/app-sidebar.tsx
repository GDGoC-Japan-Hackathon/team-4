'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Home, Settings, BookMarked, BotMessageSquare, Users } from 'lucide-react';
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarFooter,
  SidebarContent,
} from '@/components/ui/sidebar';
import { Separator } from './ui/separator';
import { Button } from './ui/button';

export default function AppSidebar() {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations('nav');
  const tNotes = useTranslations('notes');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const menuItems = [
    { href: '/dashboard', label: t('home'), icon: Home },
    { href: '/people', label: t('people'), icon: Users },
    { href: '/ai', label: 'AI', icon: BotMessageSquare },
    { href: '/notes', label: tNotes('title'), icon: BookMarked },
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
                  {item.label}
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
