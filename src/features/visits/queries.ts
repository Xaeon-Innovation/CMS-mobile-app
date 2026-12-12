import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchVisit, fetchVisits, fetchVisitsPage, postCancelVisit } from '@/features/visits/api';
import type { VisitsFilter } from '@/features/visits/types';

export function visitsQueryKey(filters: VisitsFilter) {
  return ['visits', filters] as const;
}

export function useVisitsQuery(filters: VisitsFilter) {
  return useQuery({
    queryKey: visitsQueryKey(filters),
    queryFn: () => fetchVisits(filters),
  });
}

export function useVisitsListInfiniteQuery(
  filters: VisitsFilter,
  scope: 'upcoming' | 'history',
) {
  return useInfiniteQuery({
    queryKey: ['visits', 'list', scope, filters],
    queryFn: ({ pageParam }) => fetchVisitsPage(pageParam, { ...filters, scope }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
  });
}

export function useVisitQuery(id: string) {
  return useQuery({
    queryKey: ['visits', 'detail', id],
    queryFn: () => fetchVisit(id),
    enabled: Boolean(id),
  });
}

export function useCancelVisitMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => postCancelVisit(id),
    onSuccess: (visit) => {
      if (visit) client.setQueryData(['visits', 'detail', visit.id], visit);
      void client.invalidateQueries({ queryKey: ['visits'] });
      void client.invalidateQueries({ queryKey: ['home'] });
    },
  });
}
