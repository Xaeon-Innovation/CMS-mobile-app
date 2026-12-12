/**
 * Server API contract for Mobadra notifications.
 * The mobile client calls these when EXPO_PUBLIC_API_URL is set.
 * Tables / scheduler notes mirror the product spec for backend implementation.
 */

export type DbNotification = {
  id: string;
  accountId: string;
  memberId: string;
  type: string;
  category: string;
  title_en: string;
  title_ar: string;
  body_en: string;
  body_ar: string;
  data: Record<string, unknown>;
  imageUrl: string | null;
  priority: string;
  readAt: string | null;
  createdAt: string;
  expiresAt: string | null;
};

export type DbNotificationPreference = {
  memberId: string;
  type: string;
  enabled: boolean;
  channels: string[];
  options: Record<string, unknown>;
};

export type DbNotificationSettings = {
  accountId: string;
  quietStart: string;
  quietEnd: string;
  timezone: string;
  offerFrequency: string;
  interests: string[];
  nearbyOnly: boolean;
};

export type DbDevice = {
  accountId: string;
  token: string;
  platform: 'ios' | 'android' | 'web';
  locale: string;
  timezone: string;
  lastSeenAt: string;
};

export type DbScheduledJob = {
  id: string;
  type: string;
  runAt: string;
  payload: Record<string, unknown>;
  status: 'pending' | 'processing' | 'done' | 'failed' | 'cancelled';
  attempts: number;
};

/**
 * Endpoints
 * GET    /notifications?category=&memberId=&cursor=
 * GET    /notifications/unread-count
 * PATCH  /notifications/{id} { read: true }
 * POST   /notifications/read-all
 * DELETE /notifications/{id}
 * GET/PATCH /notification-settings
 * GET/PATCH /notification-preferences
 * POST   /notifications/test
 * POST   /devices
 * DELETE /devices/{token}
 *
 * Delivery pipeline (BullMQ / Redis or cron):
 * event → preferences → quiet hours → frequency caps & dedupe
 * → render EN/AR template → save inbox → push (Expo/FCM/APNs)
 * → SMS fallback for visit reminders when push fails and SMS on
 *
 * Privacy: lock-screen copy stays neutral unless showDetailsOnLockScreen.
 * Marketing (offers) consent is separate from service notifications.
 */

export const SERVER_ENDPOINTS = [
  'GET /notifications',
  'GET /notifications/unread-count',
  'PATCH /notifications/:id',
  'POST /notifications/read-all',
  'DELETE /notifications/:id',
  'GET /notification-settings',
  'PATCH /notification-settings',
  'GET /notification-preferences',
  'PATCH /notification-preferences/:memberId',
  'POST /notifications/test',
  'POST /devices',
  'DELETE /devices/:token',
] as const;
