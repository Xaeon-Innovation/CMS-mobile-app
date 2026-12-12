import { BOOKING_POINTS_TEASER } from '@/features/booking/types';

const weekdayShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const monthShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthLong = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function parseDateKey(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function formatWeekday(date: string) {
  return weekdayShort[parseDateKey(date).getDay()];
}

export function formatDayNumber(date: string) {
  return String(parseDateKey(date).getDate());
}

export function formatMonthLabel(date: string) {
  const d = parseDateKey(date);
  return `${monthLong[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatCtaDateTime(date: string, time: string) {
  const d = parseDateKey(date);
  return `${weekdayShort[d.getDay()]} ${d.getDate()} ${monthShort[d.getMonth()]} · ${time} →`;
}

export function formatTicketDate(iso: string) {
  const d = new Date(iso);
  return `${weekdayShort[d.getDay()]} ${d.getDate()} ${monthShort[d.getMonth()]}`;
}

export function formatTicketTime(iso: string) {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function hospitalMonogram(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function maskEmiratesId(value: string) {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 8) return value;
  return `${digits.slice(0, 3)}-****-****${digits.slice(-4, -1)}-${digits.slice(-1)}`;
}

/** UAE Emirates ID: 784-YYYY-XXXXXXX-X */
export function isValidEmiratesId(value: string) {
  return /^784-\d{4}-\d{7}-\d$/.test(value.trim()) || /^784\d{12}$/.test(value.replace(/\D/g, ''));
}

export function isValidE164(value: string) {
  return /^\+[1-9]\d{7,14}$/.test(value.trim());
}

export function pointsAfterCheckIn(current: number) {
  return current + BOOKING_POINTS_TEASER;
}

export function pointsToGold(current: number, goldAt = 1500) {
  return Math.max(0, goldAt - pointsAfterCheckIn(current));
}

export function rangeForMonth(anchor: Date) {
  const from = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const to = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
  const toIso = (d: Date) => d.toISOString().slice(0, 10);
  return { from: toIso(from), to: toIso(to) };
}

export function rangeForStrip(anchor = new Date()) {
  const from = new Date(anchor);
  from.setHours(12, 0, 0, 0);
  const to = new Date(from);
  to.setDate(to.getDate() + 13);
  const toIso = (d: Date) => d.toISOString().slice(0, 10);
  return { from: toIso(from), to: toIso(to) };
}
