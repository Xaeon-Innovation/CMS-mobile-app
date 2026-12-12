import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  deleteFamilyMember,
  fetchFamily,
  fetchFamilyMember,
  fetchTransferByToken,
  patchFamilyMember,
  postFamilyMember,
  postTransferClaim,
  postTransferInvite,
  postTransferInviteCancel,
} from '@/features/family/api';
import type { MemberInput, TransferClaimBody } from '@/features/family/types';

export const familyKeys = {
  all: ['family'] as const,
  member: (id: string) => ['family', 'member', id] as const,
  transfer: (token: string) => ['family', 'transfer', token] as const,
};

export function useFamilyQuery() {
  return useQuery({
    queryKey: familyKeys.all,
    queryFn: fetchFamily,
  });
}

export function useFamilyMemberQuery(id: string | null) {
  return useQuery({
    queryKey: familyKeys.member(id ?? ''),
    queryFn: () => fetchFamilyMember(id!),
    enabled: Boolean(id),
  });
}

export function useTransferQuery(token: string | null) {
  return useQuery({
    queryKey: familyKeys.transfer(token ?? ''),
    queryFn: () => fetchTransferByToken(token!),
    enabled: Boolean(token),
  });
}

function invalidateFamily(client: ReturnType<typeof useQueryClient>) {
  void client.invalidateQueries({ queryKey: familyKeys.all });
  void client.invalidateQueries({ queryKey: ['profile'] });
  void client.invalidateQueries({ queryKey: ['booking', 'members'] });
}

export function useCreateMemberMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: MemberInput) => postFamilyMember(input),
    onSuccess: () => invalidateFamily(client),
  });
}

export function useUpdateMemberMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<MemberInput> }) =>
      patchFamilyMember(id, input),
    onSuccess: (data) => {
      client.setQueryData(familyKeys.member(data.id), data);
      invalidateFamily(client);
    },
  });
}

export function useRemoveMemberMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteFamilyMember(id),
    onSuccess: (data) => {
      client.setQueryData(familyKeys.all, data);
      invalidateFamily(client);
    },
  });
}

export function useTransferInviteMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => postTransferInvite(memberId),
    onSuccess: () => invalidateFamily(client),
  });
}

export function useCancelTransferMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => postTransferInviteCancel(memberId),
    onSuccess: (data) => {
      client.setQueryData(familyKeys.member(data.id), data);
      invalidateFamily(client);
    },
  });
}

export function useClaimTransferMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: TransferClaimBody) => postTransferClaim(body),
    onSuccess: () => invalidateFamily(client),
  });
}
