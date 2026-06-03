// src/hooks/useNotifications.ts
import { useState, useCallback, useEffect, useMemo } from 'react';
import { fetchNotifications, type NotificationItem } from '../services/notificationService';
import { Log } from '../middleware/logger';
import { filterNotifications } from '../utils';
import type { NotificationType } from '../config/constants';

interface UseNotificationsState {
  allNotifications: NotificationItem[];
  notifications: NotificationItem[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  limit: number;
  filterType: NotificationType | '';
  search: string;
}

interface UseNotificationsReturn extends UseNotificationsState {
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  setFilterType: (type: NotificationType | '') => void;
  setSearch: (search: string) => void;
  refresh: () => void;
}

export const useNotifications = (initialLimit = 10): UseNotificationsReturn => {
  const [allNotifications, setAllNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(initialLimit);
  const [filterType, setFilterType] = useState<NotificationType | ''>('');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    Log('frontend', 'info', 'hook', 'useNotifications: loading all database items');

    try {
      const promises = [];
      for (let i = 1; i <= 90; i++) {
        promises.push(fetchNotifications({ limit: 10, page: i }));
      }

      const results = await Promise.all(promises);
      const allItems: NotificationItem[] = [];
      
      for (const res of results) {
        if (res.data) {
          allItems.push(...res.data);
        }
      }

      // Remove duplicate entries
      const uniqueMap = new Map<string, NotificationItem>();
      allItems.forEach(item => {
        if (item.id) uniqueMap.set(item.id, item);
      });
      const uniqueItems = Array.from(uniqueMap.values());

      setAllNotifications(uniqueItems);
      Log('frontend', 'info', 'state', `Notifications state updated: ${uniqueItems.length} items loaded from backend`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load notifications';
      setError(msg);
      Log('frontend', 'error', 'hook', `useNotifications error: ${msg}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleFilterTypeChange = useCallback((type: NotificationType | '') => {
    Log('frontend', 'info', 'hook', `Filter change: type=${type || 'all'}`);
    setFilterType(type);
    setPage(1);
  }, []);

  const handleSearchChange = useCallback((text: string) => {
    Log('frontend', 'info', 'hook', `Search action: "${text}"`);
    setSearch(text);
    setPage(1);
  }, []);

  // Filter notifications client-side across the complete backend-fetched set
  const filteredNotifications = useMemo(() => {
    return filterNotifications(allNotifications, filterType, search);
  }, [allNotifications, filterType, search]);

  // Paginate notifications client-side
  const paginatedNotifications = useMemo(() => {
    const start = (page - 1) * limit;
    return filteredNotifications.slice(start, start + limit);
  }, [filteredNotifications, page, limit]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredNotifications.length / limit));
  }, [filteredNotifications, limit]);

  return {
    allNotifications,
    notifications: paginatedNotifications,
    loading,
    error,
    page,
    totalPages,
    limit,
    filterType,
    search,
    setPage,
    setLimit,
    setFilterType: handleFilterTypeChange,
    setSearch: handleSearchChange,
    refresh: load,
  };
};
