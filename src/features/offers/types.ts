import type { Offer } from '@/features/home/types';

export type OfferPriceRange = 'any' | 'free' | 'under200' | '200to400' | 'over400';

export type OfferFilters = {
  query: string;
  specialtyId: string;
  hospitalIds: string[];
  specialtyIds: string[];
  priceRange: OfferPriceRange;
  endingSoon: boolean;
};

export type OffersPage = {
  items: Offer[];
  page: number;
  pageSize: number;
  total: number;
  nextPage: number | null;
  specialties: { id: string; label: string }[];
  hospitals: { id: string; name: string }[];
};

export const defaultOfferFilters: OfferFilters = {
  query: '',
  specialtyId: 'all',
  hospitalIds: [],
  specialtyIds: [],
  priceRange: 'any',
  endingSoon: false,
};

export const PAGE_SIZE = 5;
export const ENDING_SOON_DAYS = 14;
