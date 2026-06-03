import { PRIORITY_MAP } from './config/constants';
import type { NotificationItem } from './services/notificationService';

export const parseDate = (dateStr: string): Date => {
  if (!dateStr) return new Date();
  const formatted = dateStr.includes(' ') && !dateStr.includes('T')
    ? dateStr.replace(' ', 'T') + 'Z'
    : dateStr;
  const d = new Date(formatted);
  return isNaN(d.getTime()) ? new Date(dateStr) : d;
};

export const getPriority = (type: string): number => {
  return PRIORITY_MAP[type] ?? 0;
};

export const sortByPriority = (items: NotificationItem[]): NotificationItem[] => {
  return [...items].sort((a, b) => {
    const pa = getPriority(a.notification_type);
    const pb = getPriority(b.notification_type);
    if (pb !== pa) return pb - pa;
    
    const ta = parseDate(a.created_at).getTime();
    const tb = parseDate(b.created_at).getTime();
    return tb - ta;
  });
};

export const getTopN = (items: NotificationItem[], n: number): NotificationItem[] => {
  return sortByPriority(items).slice(0, n);
};

export const formatRelativeTime = (timestamp: string): string => {
  const diff = Date.now() - parseDate(timestamp).getTime();
  const sec = Math.floor(diff / 1000);
  const min = Math.floor(sec / 60);
  const hr = Math.floor(min / 60);
  const day = Math.floor(hr / 24);

  if (sec < 60) return 'just now';
  if (min < 60) return `${min}m ago`;
  if (hr < 24) return `${hr}h ago`;
  return `${day}d ago`;
};

export const filterNotifications = (
  items: NotificationItem[],
  type: string,
  search: string
): NotificationItem[] => {
  return items.filter((n) => {
    const matchType = !type || n.notification_type === type;
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      n.message.toLowerCase().includes(q) ||
      n.notification_type.toLowerCase().includes(q);
    return matchType && matchSearch;
  });
};
