import { useQuery } from '@tanstack/react-query';

import { fetchAssessmentHistory } from '@/features/check/api';

export const checkKeys = {
  history: (memberId?: string) => ['check', 'history', memberId ?? 'all'] as const,
};

export function useAssessmentHistoryQuery(memberId?: string) {
  return useQuery({
    queryKey: checkKeys.history(memberId),
    queryFn: () => fetchAssessmentHistory(memberId),
  });
}
