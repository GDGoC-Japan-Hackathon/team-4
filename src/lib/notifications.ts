export type AppNotification = {
  id: string;
  type: 'ai-reply' | 'conversation-suggestion';
  postId?: string;
  replyId?: string;
  personaName?: string;
  personId?: string;
  personName?: string;
  suggestion?: string;
  message: string;
  createdAt: string;
  timestamp: number;
  read: boolean;
};

const STORAGE_KEY = 'appNotifications';
export const NOTIFICATIONS_UPDATED_EVENT = 'notificationsUpdated';

function readNotifications(): AppNotification[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeNotifications(items: AppNotification[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT));
}

export function getNotifications(): AppNotification[] {
  return readNotifications();
}

export function addNotification(input: Omit<AppNotification, 'id' | 'createdAt' | 'timestamp' | 'read'>) {
  const now = Date.now();
  const next: AppNotification = {
    ...input,
    id: `${now}-${Math.random().toString(36).slice(2, 10)}`,
    createdAt: new Date(now).toISOString(),
    timestamp: now,
    read: false,
  };
  const items = [next, ...readNotifications()].slice(0, 200);
  writeNotifications(items);
}

export function markNotificationAsRead(id: string) {
  const items = readNotifications().map((n) => (n.id === id ? { ...n, read: true } : n));
  writeNotifications(items);
}

export function markAllNotificationsAsRead() {
  const items = readNotifications().map((n) => ({ ...n, read: true }));
  writeNotifications(items);
}

export function clearNotifications() {
  writeNotifications([]);
}

export function getUnreadNotificationCount(): number {
  return readNotifications().filter((n) => !n.read).length;
}
