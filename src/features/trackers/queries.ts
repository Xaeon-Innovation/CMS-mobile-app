import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchTrackersBootstrap, fetchTrackersDay, postTrackerEntry } from '@/features/trackers/api';
import type { TrackerEntryBody, TrackersDayPayload } from '@/features/trackers/types';

export function trackersQueryKey(memberId: string, date: string) {
  return ['trackers', memberId, date] as const;
}

export function useTrackersBootstrapQuery(memberId?: string, date?: string) {
  return useQuery({
    queryKey: ['trackers', 'bootstrap', memberId, date],
    queryFn: () => fetchTrackersBootstrap(memberId, date),
  });
}

export function useTrackersDayQuery(memberId: string, date: string, enabled = true) {
  return useQuery({
    queryKey: trackersQueryKey(memberId, date),
    queryFn: () => fetchTrackersDay(memberId, date),
    enabled: enabled && Boolean(memberId && date),
  });
}

export function useTrackerEntryMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ type, body }: { type: string; body: TrackerEntryBody }) => postTrackerEntry(type, body),
    onSuccess: (day: TrackersDayPayload) => {
      client.setQueryData(trackersQueryKey(day.memberId, day.date), day);
      void client.invalidateQueries({ queryKey: ['home'] });
    },
  });
}
