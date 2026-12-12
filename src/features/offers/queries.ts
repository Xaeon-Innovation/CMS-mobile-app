import { useInfiniteQuery } from '@tanstack/react-query';

import { fetchOffersPage } from '@/features/offers/api';
import type { OfferFilters } from '@/features/offers/types';

export function useOffersInfiniteQuery(filters: OfferFilters) {
  return useInfiniteQuery({
    queryKey: ['offers', 'list', filters],
    queryFn: ({ pageParam }) => fetchOffersPage(pageParam, filters),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
  });
}
