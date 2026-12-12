import type { NotificationsCopy } from '@/features/notifications/copy';
import type {
  NotificationCategory,
  NotificationItem,
  NotificationsPage,
} from '@/features/notifications/types';
import { PAGE_SIZE } from '@/features/notifications/types';
import type { Locale } from '@/stores/locale-store';

export function localizedTitle(item: NotificationItem, locale: Locale) {
  return locale === 'ar' ? item.titleAr : item.titleEn;
}

export function localizedBody(item: NotificationItem, locale: Locale) {
  return locale === 'ar' ? item.bodyAr : item.bodyEn;
}

export function relativeTime(iso: string, text: NotificationsCopy, now = Date.now()) {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return text.relative.justNow;
  if (minutes < 60) return text.relative.minutes(minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return text.relative.hours(hours);
  const days = Math.floor(hours / 24);
  return text.relative.days(days);
}

export type TimeSection = 'today' | 'yesterday' | 'thisWeek' | 'earlier';

export function timeSectionFor(iso: string, now = new Date()): TimeSection {
  const date = new Date(iso);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfWeek.getDate() - 6);

  if (date >= startOfToday) return 'today';
  if (date >= startOfYesterday) return 'yesterday';
  if (date >= startOfWeek) return 'thisWeek';
  return 'earlier';
}

export function groupBySection(items: NotificationItem[]) {
  const order: TimeSection[] = ['today', 'yesterday', 'thisWeek', 'earlier'];
  const map: Record<TimeSection, NotificationItem[]> = {
    today: [],
    yesterday: [],
    thisWeek: [],
    earlier: [],
  };
  for (const item of items) {
    if (item.pinned) continue;
    map[timeSectionFor(item.createdAt)].push(item);
  }
  return order
    .filter((key) => map[key].length > 0)
    .map((key) => ({ key, items: map[key] }));
}

export function unreadByCategory(items: NotificationItem[]) {
  const counts: Record<NotificationCategory | 'all', number> = {
    all: 0,
    visits: 0,
    health: 0,
    offers: 0,
    rewards: 0,
    account: 0,
    ai: 0,
    service: 0,
  };
  for (const item of items) {
    if (item.readAt) continue;
    counts.all += 1;
    counts[item.category] += 1;
  }
  return counts;
}

export function paginateInbox(
  items: NotificationItem[],
  cursor: string | null,
  filters: { category?: NotificationCategory | 'all'; memberId?: string | null },
): NotificationsPage {
  let filtered = [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  if (filters.category && filters.category !== 'all') {
    filtered = filtered.filter((item) => item.category === filters.category);
  }
  if (filters.memberId) {
    filtered = filtered.filter((item) => item.memberId === filters.memberId);
  }

  const start = cursor ? Number(cursor) : 0;
  const slice = filtered.slice(start, start + PAGE_SIZE);
  const next = start + PAGE_SIZE < filtered.length ? String(start + PAGE_SIZE) : null;
  const upNext = items.find((item) => item.pinned && !item.readAt) ?? items.find((item) => item.pinned) ?? null;

  return {
    items: slice,
    nextCursor: next,
    unreadByCategory: unreadByCategory(items),
    upNext,
  };
}

export function visitCountdownLabel(
  startsAt: string,
  text: NotificationsCopy,
  now = Date.now(),
) {
  const ms = new Date(startsAt).getTime() - now;
  if (ms <= 0) return text.upNext;
  const hours = Math.floor(ms / 3600_000);
  if (hours >= 20) return text.countdown.tomorrow;
  if (hours >= 1) return text.countdown.hours(hours);
  const minutes = Math.max(1, Math.floor(ms / 60_000));
  return text.countdown.minutes(minutes);
}

export function parseTimeToMinutes(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

export function formatMinutesToTime(total: number) {
  const normalized = ((total % (24 * 60)) + 24 * 60) % (24 * 60);
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
