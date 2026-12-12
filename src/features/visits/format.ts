import { localeTag } from '@/features/home/format';
import type { Locale } from '@/stores/locale-store';

import {
  DEFAULT_WEEK_START,
  type Visit,
  type VisitRelation,
  type VisitStatus,
  type WeekStartDay,
} from '@/features/visits/types';

export function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isPastDay(date: Date, now = new Date()) {
  return startOfDay(date).getTime() < startOfDay(now).getTime();
}

export function isUpcomingVisit(visit: Visit, now = new Date()) {
  return visit.status === 'upcoming' && new Date(visit.dateTime).getTime() >= now.getTime() - 60_000;
}

export function isHistoryVisit(visit: Visit, now = new Date()) {
  return !isUpcomingVisit(visit, now);
}

/** Build a calendar month grid; weekStart is configurable (default Saturday). */
export function monthGrid(year: number, month: number, weekStart: WeekStartDay = DEFAULT_WEEK_START) {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (first.getDay() - weekStart + 7) % 7;
  const cells: (Date | null)[] = [];

  for (let index = 0; index < offset; index += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function weekdayHeaders(locale: Locale, weekStart: WeekStartDay = DEFAULT_WEEK_START) {
  // 6 Jan 2024 is a Saturday — shift so index 0 matches `weekStart`.
  const saturday = new Date(2024, 0, 6);
  const start = new Date(saturday);
  start.setDate(saturday.getDate() + ((weekStart - 6 + 7) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return new Intl.DateTimeFormat(localeTag(locale), { weekday: 'narrow' }).format(day);
  });
}

export function monthTitle(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(localeTag(locale), { month: 'long', year: 'numeric' }).format(date);
}

export function selectedDayTitle(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(localeTag(locale), {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function visitTimeParts(iso: string, locale: Locale) {
  const date = new Date(iso);
  const hour = new Intl.DateTimeFormat(localeTag(locale), { hour: 'numeric', hour12: true }).format(date);
  // Split "10 AM" / "10:30 AM" style into hour block + meridiem when possible
  const parts = new Intl.DateTimeFormat(localeTag(locale), {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(date);

  const hourPart = parts.find((part) => part.type === 'hour')?.value ?? '';
  const minutePart = parts.find((part) => part.type === 'minute')?.value ?? '';
  const dayPeriod = parts.find((part) => part.type === 'dayPeriod')?.value ?? '';
  const showMinutes = minutePart && minutePart !== '00';

  return {
    hourLabel: showMinutes ? `${hourPart}:${minutePart}` : hourPart || hour,
    meridiem: dayPeriod,
  };
}

export function visitDotKind(visit: Visit): 'upcoming' | 'past' | 'offer' {
  if (visit.offerId) return 'offer';
  if (visit.status === 'upcoming') return 'upcoming';
  return 'past';
}

export function dotsForDay(visits: Visit[], limit = 3) {
  const kinds = visits.map(visitDotKind);
  const unique: Array<'upcoming' | 'past' | 'offer'> = [];
  for (const kind of kinds) {
    if (!unique.includes(kind)) unique.push(kind);
    if (unique.length >= limit) break;
  }
  // Prefer showing one dot per visit up to limit, preserving order
  if (visits.length <= limit) {
    return visits.slice(0, limit).map(visitDotKind);
  }
  return unique.slice(0, limit);
}

export function relationKey(relation: VisitRelation) {
  return relation;
}

export function statusTone(status: VisitStatus): 'mist' | 'gold' | 'grey' | 'red' {
  if (status === 'completed') return 'mist';
  if (status === 'cancelled') return 'grey';
  if (status === 'no_show') return 'red';
  return 'gold';
}

export function mapsUrl(hospital: Visit['hospital']) {
  if (hospital.latitude != null && hospital.longitude != null) {
    return `https://www.google.com/maps/search/?api=1&query=${hospital.latitude},${hospital.longitude}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hospital.name)}`;
}

export function googleCalendarUrl(visit: Visit) {
  const start = new Date(visit.dateTime);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const stamp = (date: Date) =>
    date
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: visit.specialty,
    dates: `${stamp(start)}/${stamp(end)}`,
    details: `${visit.doctor} · ${visit.hospital.name}`,
    location: visit.hospital.name,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function groupVisitsByDate(visits: Visit[]) {
  const map = new Map<string, Visit[]>();
  for (const visit of visits) {
    const key = toDateKey(new Date(visit.dateTime));
    const list = map.get(key) ?? [];
    list.push(visit);
    map.set(key, list);
  }
  for (const list of map.values()) {
    list.sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
  }
  return map;
}
