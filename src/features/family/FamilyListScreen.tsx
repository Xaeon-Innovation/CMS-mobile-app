import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ChevronLeft, UserPlus, Users } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { Screen } from '@/components/ui/Screen';
import { SkeletonCard, SkeletonHero } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { FamilySummaryCard } from '@/features/family/FamilySummaryCard';
import { MemberRow } from '@/features/family/MemberRow';
import { useFamilyCopy } from '@/features/family/copy';
import {
  useCancelTransferMutation,
  useFamilyQuery,
  useRemoveMemberMutation,
  useTransferInviteMutation,
} from '@/features/family/queries';
import type { FamilyMember } from '@/features/family/types';
import { openBooking } from '@/features/booking/navigate';
import { track } from '@/lib/analytics';
import { mirrorStyle } from '@/lib/direction';
import { useToastStore } from '@/stores/toast-store';
import { colors, layout, shadow, spacing } from '@/theme/tokens';

export function FamilyListScreen() {
  const text = useFamilyCopy();
  const { t } = useTranslation();
  const family = useFamilyQuery();
  const remove = useRemoveMemberMutation();
  const invite = useTransferInviteMutation();
  const cancelInvite = useCancelTransferMutation();
  const showToast = useToastStore((s) => s.show);
  const [pendingRemove, setPendingRemove] = useState<FamilyMember | null>(null);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/profile');
  };

  const members = family.data?.members ?? [];
  const openEdit = (memberId?: string) => {
    router.push({
      pathname: '/family/edit',
      params: memberId ? { id: memberId } : {},
    });
  };

  return (
    <Screen
      onRefresh={() => {
        void family.refetch();
      }}
      refreshing={family.isRefetching && !family.isPending}
      style={{ gap: spacing[4] }}
    >
      <View className="flex-row items-center" style={{ minHeight: layout.iconButton, gap: 12 }}>
        <PressableScale
          accessibilityLabel={text.back}
          onPress={goBack}
          style={{
            width: layout.iconButton,
            height: layout.iconButton,
            borderRadius: layout.iconButton / 2,
            backgroundColor: colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
            ...shadow.icon,
          }}
        >
          <View style={mirrorStyle()}>
            <ChevronLeft color={colors.ink} size={18} strokeWidth={1.75} />
          </View>
        </PressableScale>
        <Text style={{ flex: 1 }} variant="title">
          {text.title}
        </Text>
        <IconButton
          accessibilityLabel={text.addMemberA11y}
          icon={UserPlus}
          onPress={() => openEdit()}
        />
      </View>

      {family.isError && !family.data ? (
        <ErrorState
          body={t('family.errorBody')}
          onRetry={() => void family.refetch()}
          title={t('family.errorTitle')}
        />
      ) : family.isPending && !family.data ? (
        <View style={{ gap: 12 }}>
          <SkeletonHero />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      ) : members.length === 0 ? (
        <EmptyState
          actionLabel={t('family.emptyAction')}
          body={t('family.emptyBody')}
          icon={Users}
          onAction={() => openEdit()}
          title={t('family.emptyTitle')}
        />
      ) : (
        <>
          <FamilySummaryCard
            memberCount={members.length}
            members={members}
            totalPoints={family.data?.totalPoints ?? 0}
            totalVisits={family.data?.totalVisits ?? 0}
          />

          <View style={{ gap: 10 }}>
            {members.map((member) => (
              <MemberRow
                key={member.id}
                member={member}
                onBook={() => openBooking({ memberId: member.id, step: 'who' })}
                onCancelInvite={() => {
                  cancelInvite.mutate(member.id, {
                    onSuccess: () => showToast(text.cancelInvite),
                  });
                }}
                onEdit={() => openEdit(member.id)}
                onPress={() =>
                  router.push({ pathname: '/family/[id]', params: { id: member.id } })
                }
                onRemove={() => setPendingRemove(member)}
                onResendInvite={() => {
                  invite.mutate(member.id, {
                    onSuccess: () => {
                      void Haptics.notificationAsync(
                        Haptics.NotificationFeedbackType.Success,
                      ).catch(() => undefined);
                      track('transfer_invite_sent', { memberId: member.id });
                      showToast(text.inviteSent(member.firstName));
                    },
                  });
                }}
              />
            ))}
          </View>

          <Button
            fill
            label={text.addMember}
            onPress={() => openEdit()}
            variant="soft"
          />
        </>
      )}

      <BottomSheet
        onClose={() => setPendingRemove(null)}
        title={text.removeTitle}
        visible={Boolean(pendingRemove)}
      >
        <View style={{ gap: 14 }}>
          <Text tone="muted" variant="body">
            {pendingRemove ? text.removeBody(pendingRemove.fullName) : ''}
          </Text>
          <Button
            label={text.removeConfirm}
            onPress={() => {
              if (!pendingRemove) return;
              remove.mutate(pendingRemove.id, {
                onSuccess: () => setPendingRemove(null),
              });
            }}
          />
          <Button
            label={text.keepMember}
            onPress={() => setPendingRemove(null)}
            variant="soft"
          />
        </View>
      </BottomSheet>
    </Screen>
  );
}
