import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  deleteNotification,
  disableNotificationType,
  fetchMemberPreferences,
  fetchNotificationMembers,
  fetchNotificationSettings,
  fetchNotificationsPage,
  fetchUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
  patchMemberPreferences,
  patchNotificationSettings,
  performNotificationAction,
  sendTestNotification,
} from '@/features/notifications/api';
import type {
  AccountNotificationSettings,
  MemberNotificationPreferences,
  NotificationCategory,
  NotificationTypeKey,
} from '@/features/notifications/types';

export const notificationKeys = {
  all: ['notifications'] as const,
  list: (category: NotificationCategory | 'all', memberId: string | null) =>
    [...notificationKeys.all, 'list', category, memberId] as const,
  unread: ['notifications', 'unread'] as const,
  settings: ['notifications', 'settings'] as const,
  members: ['notifications', 'members'] as const,
  memberPrefs: ['notifications', 'member-prefs'] as const,
};

export function useNotificationsInfiniteQuery(
  category: NotificationCategory | 'all',
  memberId: string | null,
) {
  return useInfiniteQuery({
    queryKey: notificationKeys.list(category, memberId),
    queryFn: ({ pageParam }) =>
      fetchNotificationsPage({ cursor: pageParam, category, memberId }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
}

export function useUnreadCountQuery() {
  return useQuery({
    queryKey: notificationKeys.unread,
    queryFn: fetchUnreadCount,
    refetchOnWindowFocus: true,
  });
}

export function useNotificationSettingsQuery() {
  return useQuery({
    queryKey: notificationKeys.settings,
    queryFn: fetchNotificationSettings,
  });
}

export function useNotificationMembersQuery() {
  return useQuery({
    queryKey: notificationKeys.members,
    queryFn: fetchNotificationMembers,
  });
}

export function useMemberPreferencesQuery() {
  return useQuery({
    queryKey: notificationKeys.memberPrefs,
    queryFn: fetchMemberPreferences,
  });
}

function invalidateInbox(client: ReturnType<typeof useQueryClient>) {
  void client.invalidateQueries({ queryKey: notificationKeys.all });
}

export function useMarkReadMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, read }: { id: string; read: boolean }) => markNotificationRead(id, read),
    onSuccess: () => invalidateInbox(client),
  });
}

export function useMarkAllReadMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => invalidateInbox(client),
  });
}

export function useDeleteNotificationMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteNotification(id),
    onSuccess: () => invalidateInbox(client),
  });
}

export function usePatchSettingsMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<AccountNotificationSettings>) => patchNotificationSettings(patch),
    onMutate: async (patch) => {
      await client.cancelQueries({ queryKey: notificationKeys.settings });
      const previous = client.getQueryData<AccountNotificationSettings>(notificationKeys.settings);
      if (previous) {
        client.setQueryData(notificationKeys.settings, { ...previous, ...patch });
      }
      return { previous };
    },
    onError: (_err, _patch, ctx) => {
      if (ctx?.previous) client.setQueryData(notificationKeys.settings, ctx.previous);
    },
    onSettled: () => {
      void client.invalidateQueries({ queryKey: notificationKeys.settings });
    },
  });
}

export function usePatchMemberPrefsMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      memberId,
      patch,
    }: {
      memberId: string;
      patch: Partial<MemberNotificationPreferences>;
    }) => patchMemberPreferences(memberId, patch),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: notificationKeys.memberPrefs });
    },
  });
}

export function useDisableTypeMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (type: NotificationTypeKey) => disableNotificationType(type),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: notificationKeys.settings });
    },
  });
}

export function useNotificationActionMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, actionId }: { id: string; actionId: string }) =>
      performNotificationAction(id, actionId),
    onSuccess: () => invalidateInbox(client),
  });
}

export function useTestNotificationMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: sendTestNotification,
    onSuccess: () => invalidateInbox(client),
  });
}
