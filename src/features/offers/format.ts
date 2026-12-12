import type { Locale } from '@/stores/locale-store';

import type { Offer } from '@/features/home/types';
import type { PillTone } from '@/components/ui/Pill';
import { localeTag } from '@/features/home/format';
import type { OfferFilters, OfferPriceRange } from '@/features/offers/types';
import { ENDING_SOON_DAYS } from '@/features/offers/types';

export function offerBadge(offer: Offer, freeLabel: string, packageLabel: string): { label: string; tone: PillTone } {
  if (offer.discountLabel) {
    const lower = offer.discountLabel.toLowerCase();
    if (lower.includes('%')) return { label: offer.discountLabel, tone: 'gold' };
    if (lower.includes('free') || offer.priceAed === 0) return { label: offer.discountLabel, tone: 'mist' };
    return { label: offer.discountLabel, tone: 'gold' };
  }
  if (offer.priceAed === 0) return { label: freeLabel, tone: 'mist' };
  return { label: packageLabel, tone: 'mist' };
}

export function formatAed(value: number, locale: Locale) {
  const amount = new Intl.NumberFormat(localeTag(locale)).format(value);
  return locale === 'ar' ? `${amount} د.إ` : `AED ${amount}`;
}

export function formatValidUntil(iso: string, locale: Locale) {
  return new Intl.DateTimeFormat(localeTag(locale), { day: 'numeric', month: 'short' }).format(new Date(iso));
}

export function formatPointsEarn(points: number | null, locale: Locale, template: (value: string) => string) {
  if (points == null || points <= 0) return '—';
  const value = new Intl.NumberFormat(localeTag(locale)).format(points);
  return template(value);
}

export function matchesPriceRange(offer: Offer, range: OfferPriceRange) {
  if (range === 'any') return true;
  if (range === 'free') return offer.priceAed === 0;
  if (offer.priceAed == null) return false;
  if (range === 'under200') return offer.priceAed > 0 && offer.priceAed < 200;
  if (range === '200to400') return offer.priceAed >= 200 && offer.priceAed <= 400;
  return offer.priceAed > 400;
}

export function isEndingSoon(iso: string, now = new Date()) {
  const end = new Date(iso).getTime();
  const start = now.getTime();
  const days = (end - start) / 86_400_000;
  return days >= 0 && days <= ENDING_SOON_DAYS;
}

export function filterOffers(offers: Offer[], filters: OfferFilters) {
  const query = filters.query.trim().toLowerCase();
  return offers.filter((offer) => {
    if (filters.specialtyId !== 'all' && offer.specialtyId !== filters.specialtyId) return false;
    if (filters.hospitalIds.length > 0 && !filters.hospitalIds.includes(offer.hospital.id)) return false;
    if (filters.specialtyIds.length > 0 && !filters.specialtyIds.includes(offer.specialtyId)) return false;
    if (!matchesPriceRange(offer, filters.priceRange)) return false;
    if (filters.endingSoon && !isEndingSoon(offer.validUntil)) return false;
    if (!query) return true;
    const haystack = `${offer.title} ${offer.description} ${offer.hospital.name} ${offer.specialtyLabel}`.toLowerCase();
    return haystack.includes(query);
  });
}

export function uniqueSpecialties(offers: Offer[]) {
  const map = new Map<string, string>();
  for (const offer of offers) {
    if (!map.has(offer.specialtyId)) map.set(offer.specialtyId, offer.specialtyLabel);
  }
  return [...map.entries()]
    .map(([id, label]) => ({ id, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function uniqueHospitals(offers: Offer[]) {
  const map = new Map<string, string>();
  for (const offer of offers) {
    if (!map.has(offer.hospital.id)) map.set(offer.hospital.id, offer.hospital.name);
  }
  return [...map.entries()]
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
