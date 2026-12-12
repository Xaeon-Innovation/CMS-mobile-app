import { offersFixture } from '@/features/home/fixtures';
import type { Offer } from '@/features/home/types';
import { filterOffers, uniqueHospitals, uniqueSpecialties } from '@/features/offers/format';
import { PAGE_SIZE, type OfferFilters, type OffersPage } from '@/features/offers/types';

const base = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');

async function getJson<T>(path: string): Promise<T | null> {
  if (!base) return null;
  const response = await fetch(`${base}${path}`);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return (await response.json()) as T;
}

function paginate(offers: Offer[], page: number, pageSize: number): OffersPage {
  const start = (page - 1) * pageSize;
  const items = offers.slice(start, start + pageSize);
  const total = offers.length;
  const hasMore = start + pageSize < total;
  return {
    items,
    page,
    pageSize,
    total,
    nextPage: hasMore ? page + 1 : null,
    specialties: uniqueSpecialties(offersFixture),
    hospitals: uniqueHospitals(offersFixture),
  };
}

export async function fetchOfferById(id: string): Promise<Offer | null> {
  const remote = await getJson<Offer>(`/offers/${id}`);
  if (remote) return remote;
  return offersFixture.find((offer) => offer.id === id) ?? null;
}

export async function fetchOffersPage(page: number, filters: OfferFilters): Promise<OffersPage> {
  const params = new URLSearchParams({
    active: 'true',
    page: String(page),
    pageSize: String(PAGE_SIZE),
  });
  if (filters.query.trim()) params.set('q', filters.query.trim());
  if (filters.specialtyId !== 'all') params.set('specialtyId', filters.specialtyId);
  if (filters.hospitalIds.length) params.set('hospitalIds', filters.hospitalIds.join(','));
  if (filters.specialtyIds.length) params.set('specialtyIds', filters.specialtyIds.join(','));
  if (filters.priceRange !== 'any') params.set('priceRange', filters.priceRange);
  if (filters.endingSoon) params.set('endingSoon', 'true');

  const remote = await getJson<OffersPage>(`/offers?${params.toString()}`);
  if (remote) return remote;

  const filtered = filterOffers(offersFixture, filters);
  return paginate(filtered, page, PAGE_SIZE);
}
