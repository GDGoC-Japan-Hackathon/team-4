'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, Settings, BotMessageSquare } from 'lucide-react';
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarContent,
} from '@/components/ui/sidebar';
import { Separator } from './ui/separator';
import { Button } from './ui/button';
import { useTranslations } from 'next-intl';

export default function AppSidebar() {
  const pathname = usePathname();
  const t = useTranslations('nav');

  const menuItems = [
    { href: '/dashboard', label: t('home'), icon: Home },
    { href: '/people', label: t('people'), icon: Users },
    { href: '/settings', label: t('settings'), icon: Settings },
  ];

  return (
    <>
      <SidebarHeader>
        <div className="inline-flex items-center gap-2">
          <BotMessageSquare className="h-6 w-6 text-primary" />
          <span className="font-headline text-lg font-semibold text-sidebar-foreground">
            Recall & Connect
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.label}>
              <Button
                variant={pathname.startsWith(item.href) ? 'secondary' : 'ghost'}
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
          <p>&copy; 2024 Recall & Connect</p>
        </div>
      </SidebarFooter>
    </>
  );
}
