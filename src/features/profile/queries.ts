import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchProfile, fetchQrToken, patchProfileInfo } from '@/features/profile/api';
import type { ProfileInfo } from '@/features/profile/types';

export function useProfileQuery() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: fetchProfile,
  });
}

export function useQrTokenQuery(memberId: string | null, enabled = true) {
  return useQuery({
    queryKey: ['profile', 'qr-token', memberId],
    queryFn: () => fetchQrToken(memberId!),
    enabled: Boolean(memberId) && enabled,
    refetchInterval: (query) => {
      const ttl = query.state.data?.ttlSeconds ?? 60;
      // Refresh a few seconds before expiry so the code never goes stale on screen.
      return Math.max(15, (ttl - 5) * 1000);
    },
    staleTime: 0,
  });
}

export function useUpdateProfileMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (partial: Partial<ProfileInfo>) => patchProfileInfo(partial),
    onSuccess: (data) => {
      client.setQueryData(['profile'], data);
    },
  });
}
