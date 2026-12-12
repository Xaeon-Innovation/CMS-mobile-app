import { useQuery } from '@tanstack/react-query';

import { fetchHome, fetchOffers } from '@/features/home/api';

export function useHomeQuery() {
  return useQuery({
    queryKey: ['home'],
    queryFn: fetchHome,
  });
}

export function useOffersQuery() {
  return useQuery({
    queryKey: ['offers', { active: true }],
    queryFn: fetchOffers,
  });
}
