import { defaultAccountSettings } from '@/features/notifications/catalog';
import { paginateInbox, unreadByCategory } from '@/features/notifications/format';
import {
  getInboxState,
  getMemberPrefsState,
  getSettingsState,
  notificationMembersFixture,
  setInboxState,
  setMemberPrefsState,
  setSettingsState,
} from '@/features/notifications/fixtures';
import type {
  AccountNotificationSettings,
  DeviceRegistration,
  MemberNotificationPreferences,
  NotificationCategory,
  NotificationItem,
  NotificationMember,
  NotificationsPage,
  NotificationTypeKey,
} from '@/features/notifications/types';

const base = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T | null> {
  if (!base) return null;
  try {
    const response = await fetch(`${base}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
    if (!response.ok) return null;
    if (response.status === 204) return null;
    return (await response.json()) as T;
  } catch {
    // Fall through to fixtures when the CMS is unreachable (e.g. local web).
    return null;
  }
}

export async function fetchNotificationsPage(input: {
  cursor?: string | null;
  category?: NotificationCategory | 'all';
  memberId?: string | null;
}): Promise<NotificationsPage> {
  const params = new URLSearchParams();
  if (input.cursor) params.set('cursor', input.cursor);
  if (input.category && input.category !== 'all') params.set('category', input.category);
  if (input.memberId) params.set('memberId', input.memberId);
  const qs = params.toString();
  const remote = await request<NotificationsPage>(`/notifications${qs ? `?${qs}` : ''}`);
  if (remote) return remote;
  return paginateInbox(getInboxState(), input.cursor ?? null, {
    category: input.category,
    memberId: input.memberId,
  });
}

export async function fetchUnreadCount(): Promise<{ count: number }> {
  const remote = await request<{ count: number }>('/notifications/unread-count');
  if (remote) return remote;
  return { count: unreadByCategory(getInboxState()).all };
}

export async function markNotificationRead(id: string, read: boolean): Promise<NotificationItem> {
  const remote = await request<NotificationItem>(`/notifications/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ read }),
  });
  if (remote) return remote;

  const next = getInboxState().map((item) =>
    item.id === id ? { ...item, readAt: read ? new Date().toISOString() : null } : item,
  );
  setInboxState(next);
  const found = next.find((item) => item.id === id);
  if (!found) throw new Error('Notification not found');
  return found;
}

export async function markAllNotificationsRead(): Promise<void> {
  const remote = await request<null>('/notifications/read-all', { method: 'POST' });
  if (remote !== null || base) return;
  setInboxState(
    getInboxState().map((item) => ({
      ...item,
      readAt: item.readAt ?? new Date().toISOString(),
    })),
  );
}

const deletedCache = new Map<string, NotificationItem>();

export async function deleteNotification(id: string): Promise<void> {
  const found = getInboxState().find((item) => item.id === id);
  if (found) deletedCache.set(id, found);
  await request<null>(`/notifications/${id}`, { method: 'DELETE' });
  setInboxState(getInboxState().filter((item) => item.id !== id));
}

export async function restoreNotification(id: string): Promise<NotificationItem | null> {
  const found = deletedCache.get(id);
  if (!found) return null;
  deletedCache.delete(id);
  setInboxState([found, ...getInboxState()]);
  return found;
}

export async function fetchNotificationSettings(): Promise<AccountNotificationSettings> {
  const remote = await request<AccountNotificationSettings>('/notification-settings');
  if (remote) return remote;
  return getSettingsState();
}

export async function patchNotificationSettings(
  patch: Partial<AccountNotificationSettings>,
): Promise<AccountNotificationSettings> {
  const remote = await request<AccountNotificationSettings>('/notification-settings', {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
  if (remote) {
    setSettingsState(remote);
    return remote;
  }
  const next = { ...getSettingsState(), ...patch };
  setSettingsState(next);
  return next;
}

export async function fetchMemberPreferences(): Promise<MemberNotificationPreferences[]> {
  const remote = await request<MemberNotificationPreferences[]>('/notification-preferences');
  if (remote) return remote;
  return getMemberPrefsState();
}

export async function patchMemberPreferences(
  memberId: string,
  patch: Partial<MemberNotificationPreferences>,
): Promise<MemberNotificationPreferences> {
  const remote = await request<MemberNotificationPreferences>(
    `/notification-preferences/${memberId}`,
    { method: 'PATCH', body: JSON.stringify(patch) },
  );
  if (remote) return remote;
  const list = getMemberPrefsState();
  const next = list.map((item) =>
    item.memberId === memberId ? { ...item, ...patch } : item,
  );
  setMemberPrefsState(next);
  return next.find((item) => item.memberId === memberId)!;
}

export async function disableNotificationType(type: NotificationTypeKey): Promise<void> {
  const settings = getSettingsState();
  const patch: Partial<AccountNotificationSettings> = {};
  switch (type) {
    case 'water_reminder':
      patch.waterEnabled = false;
      break;
    case 'steps_nudge':
      patch.stepsNudgeEnabled = false;
      break;
    case 'offer_personalized':
    case 'offer_family':
      patch.offersEnabled = false;
      break;
    case 'offer_expiring':
      patch.offerExpiringEnabled = false;
      break;
    case 'visit_feedback':
      patch.visitFeedback = false;
      break;
    case 'visit_follow_up':
      patch.followUpReminders = false;
      break;
    case 'visit_checkin_open':
      patch.checkinTips = false;
      break;
    case 'ai_follow_up':
      patch.aiFollowUp = false;
      break;
    case 'announcements':
      patch.announcements = false;
      break;
    case 'weekly_health_summary':
      patch.weeklySummaryEnabled = false;
      break;
    default:
      break;
  }
  if (Object.keys(patch).length) {
    await patchNotificationSettings(patch);
  }
  void settings;
}

export async function sendTestNotification(): Promise<NotificationItem> {
  const remote = await request<NotificationItem>('/notifications/test', { method: 'POST' });
  if (remote) {
    setInboxState([remote, ...getInboxState()]);
    return remote;
  }
  const item: NotificationItem = {
    id: `n-test-${Date.now()}`,
    type: 'announcements',
    category: 'service',
    memberId: 'member-layla',
    member: notificationMembersFixture[0],
    titleEn: 'Test notification',
    titleAr: 'تنبيه تجريبي',
    bodyEn: 'Push, local, and in-app delivery look good.',
    bodyAr: 'التسليم عبر الدفع والمحلي وداخل التطبيق يعمل جيداً.',
    data: {},
    route: '/notifications',
    priority: 'default',
    readAt: null,
    createdAt: new Date().toISOString(),
  };
  setInboxState([item, ...getInboxState()]);
  return item;
}

export async function registerDevice(payload: DeviceRegistration): Promise<void> {
  await request('/devices', { method: 'POST', body: JSON.stringify(payload) });
}

export async function unregisterDevice(token: string): Promise<void> {
  await request(`/devices/${encodeURIComponent(token)}`, { method: 'DELETE' });
}

export async function fetchNotificationMembers(): Promise<NotificationMember[]> {
  return notificationMembersFixture;
}

export async function performNotificationAction(
  id: string,
  actionId: string,
): Promise<{ ok: boolean }> {
  const remote = await request<{ ok: boolean }>(`/notifications/${id}/actions/${actionId}`, {
    method: 'POST',
  });
  if (remote) return remote;
  if (actionId === 'add_water_250' || actionId === 'taken' || actionId.startsWith('ai_')) {
    await markNotificationRead(id, true);
  }
  return { ok: true };
}

export function seedDefaultsIfNeeded() {
  if (!getSettingsState().accountId) {
    setSettingsState(defaultAccountSettings());
  }
}
