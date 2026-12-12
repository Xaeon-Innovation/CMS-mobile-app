import type { Locale } from '@/stores/locale-store';

import { localeTag } from '@/features/home/format';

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

/** Middle-East week: Saturday → Friday containing `date`. */
export function weekStartingSaturday(date: Date) {
  const cursor = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const sinceSaturday = (cursor.getDay() + 1) % 7;
  cursor.setDate(cursor.getDate() - sinceSaturday);
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(cursor);
    day.setDate(cursor.getDate() + index);
    return day;
  });
}

export function weekdayLetter(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(localeTag(locale), { weekday: 'narrow' }).format(date);
}

export function weekdayShort(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(localeTag(locale), { weekday: 'short' }).format(date);
}

export function dayNumber(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(localeTag(locale), { day: 'numeric' }).format(date);
}

export function formatLitersValue(ml: number, locale: Locale) {
  const liters = ml / 1000;
  return new Intl.NumberFormat(localeTag(locale), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(liters);
}

export function formatStepsValue(value: number, locale: Locale) {
  return new Intl.NumberFormat(localeTag(locale)).format(value);
}

export function percentOfGoal(current: number, goal: number) {
  if (goal <= 0) return 0;
  return Math.round((current / goal) * 100);
}

export function calcBmi(weightKg: number, heightCm: number) {
  if (heightCm <= 0 || weightKg <= 0) return null;
  const meters = heightCm / 100;
  return Math.round((weightKg / (meters * meters)) * 10) / 10;
}

export function formatBmi(bmi: number | null, locale: Locale) {
  if (bmi == null) return '—';
  return new Intl.NumberFormat(localeTag(locale), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(bmi);
}

export function formatSleepValue(minutes: number, locale: Locale) {
  const hours = Math.floor(minutes / 60);
  const remain = minutes % 60;
  if (locale === 'ar') return `${hours} س ${remain} د`;
  return `${hours}h ${remain}m`;
}

export function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
