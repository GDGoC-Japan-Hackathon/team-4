'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  clearNotifications,
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  NOTIFICATIONS_UPDATED_EVENT,
  type AppNotification,
} from '@/lib/notifications';

function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'たった今';
  if (minutes < 60) return `${minutes}分前`;
  if (hours < 24) return `${hours}時間前`;
  return `${days}日前`;
}

export default function NotificationsPage() {
  const router = useRouter();
  const [items, setItems] = useState<AppNotification[]>([]);

  const unreadCount = useMemo(() => items.filter((n) => !n.read).length, [items]);

  useEffect(() => {
    const refresh = () => setItems(getNotifications());
    refresh();
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const handleOpenNotification = (notification: AppNotification) => {
    markNotificationAsRead(notification.id);
    if (notification.type === 'conversation-suggestion' && notification.personId) {
      router.push(`/people/${notification.personId}`);
      return;
    }

    if (notification.type === 'ai-reply' && notification.postId) {
      const query = notification.replyId ? `?replyId=${encodeURIComponent(notification.replyId)}` : '';
      router.push(`/post/${notification.postId}${query}`);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">通知</h1>
          <p className="mt-1 text-sm text-muted-foreground">AI分析による会話提案を確認できます</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={markAllNotificationsAsRead} disabled={unreadCount === 0}>
            <CheckCheck className="mr-2 h-4 w-4" />
            すべて既読
          </Button>
          <Button variant="outline" size="sm" onClick={clearNotifications} disabled={items.length === 0}>
            <Trash2 className="mr-2 h-4 w-4" />
            クリア
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            通知一覧
          </CardTitle>
          <CardDescription>
            未読 {unreadCount} 件 / 全 {items.length} 件
          </CardDescription>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">通知はまだありません</p>
          ) : (
            <div className="space-y-2">
              {items.map((notification) => (
                <button
                  key={notification.id}
                  onClick={() => handleOpenNotification(notification)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors hover:bg-muted/40 ${
                    notification.read ? 'bg-background' : 'bg-blue-50/40 border-blue-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">{notification.message}</p>
                    <span className="shrink-0 text-xs text-muted-foreground">{formatRelativeTime(notification.timestamp)}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {notification.type === 'conversation-suggestion'
                      ? `${notification.personName || 'この友人'}との会話提案`
                      : notification.personaName
                        ? `${notification.personaName} が返信しました`
                        : 'AIが返信しました'}
                  </p>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
