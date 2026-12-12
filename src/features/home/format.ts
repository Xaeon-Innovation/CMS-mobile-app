import type { Locale } from '@/stores/locale-store';

import type { HomeCopy } from '@/features/home/copy';
import type { Offer, UpcomingVisit } from '@/features/home/types';

export function localeTag(locale: Locale) {
  return locale === 'ar' ? 'ar' : 'en';
}

export function formatPoints(value: number, locale: Locale, label: string) {
  const number = new Intl.NumberFormat(localeTag(locale)).format(value);
  return `${number} ${label}`;
}

export function formatClock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const remain = total % 60;
  return `${minutes}:${remain.toString().padStart(2, '0')}`;
}

export function youtubeId(url: string) {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return match?.[1] ?? null;
}

export function offerPrice(offer: Offer, locale: Locale) {
  if (offer.discountLabel) return offer.discountLabel;
  if (offer.priceAed == null) return '';
  if (offer.priceAed === 0) return locale === 'ar' ? 'مجاناً' : 'Free';
  const amount = new Intl.NumberFormat(localeTag(locale)).format(offer.priceAed);
  return locale === 'ar' ? `${amount} د.إ` : `AED ${amount}`;
}

export function untilLabel(iso: string, locale: Locale, prefix: string) {
  const date = new Intl.DateTimeFormat(localeTag(locale), { day: 'numeric', month: 'short' }).format(new Date(iso));
  return `${prefix} ${date}`;
}

export function visitCountdown(iso: string, locale: Locale, text: HomeCopy) {
  const date = new Date(iso);
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((startTarget - startToday) / 86_400_000);
  const time = new Intl.DateTimeFormat(localeTag(locale), { hour: 'numeric', minute: '2-digit' }).format(date);
  if (days <= 0) return `${text.today} · ${time}`;
  if (days === 1) return `${text.tomorrow} · ${time}`;
  return text.inDays(days);
}

export function visitDateParts(iso: string, locale: Locale) {
  const date = new Date(iso);
  const tag = localeTag(locale);
  return {
    weekday: new Intl.DateTimeFormat(tag, { weekday: 'short' }).format(date),
    day: new Intl.DateTimeFormat(tag, { day: 'numeric' }).format(date),
    month: new Intl.DateTimeFormat(tag, { month: 'short' }).format(date),
  };
}

export function relationLabel(relation: UpcomingVisit['relation'], text: HomeCopy) {
  return text[relation];
}

export function formatSteps(value: number, locale: Locale) {
  return new Intl.NumberFormat(localeTag(locale)).format(value);
}

export function formatStepGoal(value: number, locale: Locale) {
  if (locale === 'en' && value >= 1000 && value % 1000 === 0) return `${value / 1000}k`;
  return new Intl.NumberFormat(localeTag(locale), { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

export function stepMeta(steps: number, locale: Locale) {
  const km = (steps * 0.00074).toFixed(1);
  const kcal = Math.round(steps * 0.03974);
  const kmLabel = new Intl.NumberFormat(localeTag(locale), { maximumFractionDigits: 1 }).format(Number(km));
  const kcalLabel = new Intl.NumberFormat(localeTag(locale)).format(kcal);
  return locale === 'ar' ? `${kmLabel} كم · ${kcalLabel} سعرة` : `${kmLabel} km · ${kcalLabel} kcal`;
}

export function formatLiters(ml: number, locale: Locale) {
  const liters = ml / 1000;
  return new Intl.NumberFormat(localeTag(locale), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(liters);
}

export function formatSleep(minutes: number, locale: Locale) {
  const hours = Math.floor(minutes / 60);
  const remain = minutes % 60;
  if (locale === 'ar') return `${hours} س ${remain} د`;
  return `${hours}h ${remain}m`;
}

export function mapsUrl(hospital: UpcomingVisit['hospital']) {
  if (hospital.latitude != null && hospital.longitude != null) {
    return `https://www.google.com/maps/search/?api=1&query=${hospital.latitude},${hospital.longitude}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hospital.name)}`;
}
