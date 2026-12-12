import { router, type Href } from 'expo-router';

import { NOTIFICATION_CATALOG } from '@/features/notifications/catalog';
import { trackNotification } from '@/features/notifications/analytics';
import type { NotificationTypeKey } from '@/features/notifications/types';
import { openDeepLink, parseMobadraUrl } from '@/lib/deep-links';

export type NotificationPayload = {
  type?: string;
  route?: string;
  params?: Record<string, string>;
  memberId?: string;
  notificationId?: string;
  category?: string;
  priority?: string;
  offerId?: string;
  visitId?: string;
  token?: string;
};

export function parseNotificationData(data: unknown): NotificationPayload {
  if (!data || typeof data !== 'object') return {};
  const raw = data as Record<string, unknown>;
  const params =
    raw.params && typeof raw.params === 'object'
      ? Object.fromEntries(
          Object.entries(raw.params as Record<string, unknown>).map(([key, value]) => [
            key,
            String(value),
          ]),
        )
      : undefined;

  const offerId =
    typeof raw.offerId === 'string'
      ? raw.offerId
      : typeof (raw.data as { offerId?: string } | undefined)?.offerId === 'string'
        ? (raw.data as { offerId: string }).offerId
        : params?.offerId;
  const visitId =
    typeof raw.visitId === 'string'
      ? raw.visitId
      : params?.id && (raw.route === '/visit/[id]' || String(raw.route ?? '').includes('visit'))
        ? params.id
        : params?.visitId;
  const token = typeof raw.token === 'string' ? raw.token : params?.token;

  return {
    type: typeof raw.type === 'string' ? raw.type : undefined,
    route: typeof raw.route === 'string' ? raw.route : undefined,
    params: {
      ...(params ?? {}),
      ...(offerId ? { offerId, id: params?.id ?? offerId } : {}),
      ...(visitId ? { id: visitId, visitId } : {}),
      ...(token ? { token } : {}),
    },
    memberId: typeof raw.memberId === 'string' ? raw.memberId : undefined,
    notificationId: typeof raw.notificationId === 'string' ? raw.notificationId : undefined,
    category: typeof raw.category === 'string' ? raw.category : undefined,
    priority: typeof raw.priority === 'string' ? raw.priority : undefined,
    offerId,
    visitId,
    token,
  };
}

function resolveHref(payload: NotificationPayload): Href {
  const type = payload.type as NotificationTypeKey | undefined;
  const catalogRoute = type && NOTIFICATION_CATALOG[type]?.deepLink;
  const route = payload.route ?? catalogRoute ?? '/notifications';
  const params = payload.params ?? {};

  if (payload.offerId || (route.includes('offer') && params.id)) {
    return { pathname: '/offer/[id]', params: { id: payload.offerId ?? params.id } };
  }

  if (payload.token || params.token) {
    if (route === '/claim' || route.startsWith('/claim') || type === 'transfer_invite_sent') {
      return { pathname: '/claim', params: { token: payload.token ?? params.token } };
    }
  }
  if (route === '/claim' || route.startsWith('/claim')) {
    return { pathname: '/claim', params: params.token ? { token: params.token } : {} };
  }

  if (route === '/visit/[id]' || route.startsWith('/visit/')) {
    const id = payload.visitId ?? params.id ?? params.visitId;
    if (id) return { pathname: '/visit/[id]', params: { id } };
  }

  if (route === '/family/[id]' && params.id) {
    return { pathname: '/family/[id]', params: { id: params.id } };
  }

  if (route === '/book/who' || route === '/book/datetime' || route.startsWith('/book/')) {
    const step = route.split('/').pop() || 'who';
    return { pathname: '/book/[step]', params: { step, ...params } };
  }

  if (route === '/(tabs)/ai' || route === '/ai') {
    return '/(tabs)/check';
  }

  if (route === '/offers' || route === '/(tabs)/offers') {
    if (payload.offerId || params.offerId) {
      return { pathname: '/offer/[id]', params: { id: payload.offerId ?? params.offerId } };
    }
    return '/(tabs)/offers';
  }

  if (route === '/profile') return '/(tabs)/profile';
  if (route === '/trackers') return '/trackers';
  if (route === '/family') return '/family';
  if (route === '/card') return '/card';
  if (route === '/notifications') return '/notifications';

  // Prefer mobadra URL parsing if a full URL sneaks into route
  if (route.includes('://')) {
    const href = parseMobadraUrl(route);
    if (href) return href;
  }

  if (Object.keys(params).length) {
    const qs = new URLSearchParams(params).toString();
    return `${route}?${qs}` as Href;
  }
  return route as Href;
}

export function openNotificationRoute(payload: NotificationPayload) {
  trackNotification('notification_opened', {
    type: payload.type,
    notificationId: payload.notificationId,
  });

  try {
    router.push(resolveHref(payload));
  } catch {
    router.push('/notifications');
  }
}

export function openNotificationUrl(url: string) {
  openDeepLink(url);
}
