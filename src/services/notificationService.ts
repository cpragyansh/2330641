// src/services/notificationService.ts
import axiosInstance from '../api/axiosInstance';
import { Log } from '../middleware/logger';
import type { NotificationType } from '../config/constants';

export interface NotificationItem {
  id: string;
  notification_type: string;
  message: string;
  created_at: string;
  [key: string]: unknown;
}

export interface NotificationResponse {
  data: NotificationItem[];
  total?: number;
  page?: number;
  limit?: number;
  [key: string]: unknown;
}

export interface FetchParams {
  page?: number;
  limit?: number;
  notification_type?: NotificationType | '';
}

export const fetchNotifications = async (
  params: FetchParams = {},
): Promise<NotificationResponse> => {
  const queryParts: string[] = [];
  if (params.limit) queryParts.push(`limit=${params.limit}`);
  if (params.page) queryParts.push(`page=${params.page}`);
  if (params.notification_type) queryParts.push(`notification_type=${params.notification_type}`);
  const query = queryParts.length ? `?${queryParts.join('&')}` : '';

  Log('frontend', 'info', 'api', `Fetching notifications${query}`);

  try {
    const response = await axiosInstance.get<NotificationResponse>(`/notifications${query}`);
    const rawData = response.data as any;
    let rawItems: any[] = [];
    if (Array.isArray(rawData)) {
      rawItems = rawData;
    } else if (rawData && Array.isArray(rawData.notifications)) {
      rawItems = rawData.notifications;
    } else if (rawData && Array.isArray(rawData.data)) {
      rawItems = rawData.data;
    }

    const normalisedItems: NotificationItem[] = rawItems.map((item: any) => ({
      id: item.id || item.ID || '',
      notification_type: item.notification_type || item.Type || '',
      message: item.message || item.Message || '',
      created_at: item.created_at || item.Timestamp || '',
    }));

    const normalised: NotificationResponse = {
      data: normalisedItems,
      total: typeof rawData.total === 'number' ? rawData.total : normalisedItems.length,
      page: typeof rawData.page === 'number' ? rawData.page : 1,
      limit: typeof rawData.limit === 'number' ? rawData.limit : normalisedItems.length,
    };

    Log(
      'frontend',
      'info',
      'api',
      `Notifications fetched: ${normalised.data?.length ?? 0} items`,
    );
    return normalised;
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch notifications';
    Log('frontend', 'error', 'api', `Failed to fetch notifications: ${msg}`);
    throw error;
  }
};
