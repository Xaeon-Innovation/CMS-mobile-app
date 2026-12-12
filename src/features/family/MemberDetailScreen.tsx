import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  IdCard,
  Phone,
  Shield,
  UserRound,
  Users,
} from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PressableScale } from '@/components/ui/PressableScale';
import { Screen } from '@/components/ui/Screen';
import { SkeletonHero } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { TransferInviteSheet } from '@/features/family/TransferInviteSheet';
import { useFamilyCopy } from '@/features/family/copy';
import {
  ageFromDob,
  allergiesLine,
  canTransferMember,
  formatDob,
  toProfileMember,
} from '@/features/family/format';
import {
  useFamilyMemberQuery,
  useRemoveMemberMutation,
  useTransferInviteMutation,
} from '@/features/family/queries';
import { openBooking } from '@/features/booking/navigate';
import { MembershipCard } from '@/features/profile/MembershipCard';
import { useQrTokenQuery } from '@/features/profile/queries';
import { DEFAULT_TIER_THRESHOLDS } from '@/features/profile/types';
import { maskEmiratesId, maskPhone } from '@/features/profile/format';
import { track } from '@/lib/analytics';
import { mirrorStyle } from '@/lib/direction';
import { useLocaleStore } from '@/stores/locale-store';
import { useToastStore } from '@/stores/toast-store';
import { colors, layout, shadow, spacing } from '@/theme/tokens';

export function MemberDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const text = useFamilyCopy();
  const { t } = useTranslation();
  const locale = useLocaleStore((s) => s.locale);
  const showToast = useToastStore((s) => s.show);
  const memberQuery = useFamilyMemberQuery(id ?? null);
  const qr = useQrTokenQuery(id ?? null, Boolean(id));
  const remove = useRemoveMemberMutation();
  const invite = useTransferInviteMutation();

  const [transferOpen, setTransferOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);

  const member = memberQuery.data;
  const isOwner = member?.relation === 'self';
  const showMove = member ? canTransferMember(member) : false;
  const age = member ? ageFromDob(member.dob) : null;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/family');
  };

  return (
    <Screen
      onRefresh={() => {
        void memberQuery.refetch();
      }}
      refreshing={memberQuery.isRefetching && !memberQuery.isPending}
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
        <Text style={{ flex: 1 }} numberOfLines={1} variant="title">
          {member?.fullName ?? text.title}
        </Text>
      </View>

      {memberQuery.isError && !member ? (
        <ErrorState
          body={t('family.errorBody')}
          onRetry={() => void memberQuery.refetch()}
          title={t('family.errorTitle')}
        />
      ) : memberQuery.isPending && !member ? (
        <SkeletonHero />
      ) : !member ? (
        <EmptyState
          actionLabel={text.title}
          body={t('family.notFoundBody')}
          icon={Users}
          onAction={goBack}
          title={t('family.notFoundTitle')}
        />
      ) : (
        <>
          <MembershipCard
            member={toProfileMember(member)}
            onPress={() =>
              router.push({ pathname: '/card', params: { memberId: member.id } })
            }
            qrValue={qr.data?.token ?? member.memberNo}
            thresholds={DEFAULT_TIER_THRESHOLDS}
          />

          <View className="flex-row" style={{ gap: 10 }}>
            <StatTile
              label={text.nextVisit}
              value={member.upcomingVisitLabel ?? text.noUpcoming}
            />
            <StatTile label={text.age} value={age != null ? text.years(age) : '—'} />
            <StatTile label={text.bloodType} value={member.bloodType || '—'} />
          </View>

          <Button
            fill
            label={text.bookFor(member.firstName)}
            onPress={() => openBooking({ memberId: member.id })}
          />

          <View style={{ gap: 12 }}>
            <Text variant="title">{text.information}</Text>
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 22,
                overflow: 'hidden',
                ...shadow.card,
              }}
            >
              <InfoRow
                icon={IdCard}
                label={text.nationalId}
                value={maskEmiratesId(member.nationalId)}
              />
              <InfoRow
                icon={Phone}
                label={text.phone}
                value={member.phone ? maskPhone(member.phone) : text.none}
              />
              <InfoRow
                icon={UserRound}
                label={text.dob}
                value={`${formatDob(member.dob, locale)} · ${text.genders[member.gender]}`}
              />
              <InfoRow
                icon={Droplets}
                label={text.allergies}
                value={allergiesLine(member.allergies, text)}
              />
              <InfoRow
                icon={Shield}
                label={text.insurance}
                value={member.insurance || text.none}
                last
              />
            </View>
          </View>

          {!isOwner ? (
            <View style={{ gap: 12 }}>
              <Text variant="title">{text.account}</Text>
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 22,
                  overflow: 'hidden',
                  ...shadow.card,
                }}
              >
                {showMove ? (
                  <AccountAction
                    body={text.moveBody}
                    label={text.moveTitle}
                    onPress={() => setTransferOpen(true)}
                  />
                ) : null}
                <AccountAction
                  body={text.removeFromFamilyBody}
                  danger
                  label={text.removeFromFamily}
                  last
                  onPress={() => setRemoveOpen(true)}
                />
              </View>
            </View>
          ) : null}
        </>
      )}

      <TransferInviteSheet
        member={member ?? null}
        onClose={() => setTransferOpen(false)}
        onSend={() => {
          if (!member) return;
          invite.mutate(member.id, {
            onSuccess: () => {
              void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
                () => undefined,
              );
              track('transfer_invite_sent', { memberId: member.id });
              setTransferOpen(false);
              showToast(text.inviteSent(member.firstName));
              void memberQuery.refetch();
            },
          });
        }}
        sending={invite.isPending}
        visible={transferOpen}
      />

      <BottomSheet
        onClose={() => setRemoveOpen(false)}
        title={text.removeTitle}
        visible={removeOpen}
      >
        <View style={{ gap: 14 }}>
          <Text tone="muted" variant="body">
            {member ? text.removeBody(member.fullName) : ''}
          </Text>
          <Button
            label={text.removeConfirm}
            onPress={() => {
              if (!member) return;
              remove.mutate(member.id, {
                onSuccess: () => {
                  setRemoveOpen(false);
                  router.replace('/family');
                },
              });
            }}
          />
          <Button label={text.keepMember} onPress={() => setRemoveOpen(false)} variant="soft" />
        </View>
      </BottomSheet>
    </Screen>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.surface,
        borderRadius: 18,
        padding: spacing[3],
        gap: 4,
        ...shadow.card,
      }}
    >
      <Text tone="muted" variant="labelSm">
        {label}
      </Text>
      <Text numberOfLines={2} variant="label">
        {value}
      </Text>
    </View>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  last = false,
}: {
  icon: typeof IdCard;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View
      className="flex-row items-center"
      style={{
        gap: 12,
        paddingHorizontal: spacing[4],
        paddingVertical: 14,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.line,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 12,
          backgroundColor: colors.primarySoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon color={colors.primary} size={18} strokeWidth={1.75} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text tone="muted" variant="labelSm">
          {label}
        </Text>
        <Text variant="bodySm">{value}</Text>
      </View>
    </View>
  );
}

function AccountAction({
  label,
  body,
  onPress,
  danger = false,
  last = false,
}: {
  label: string;
  body: string;
  onPress: () => void;
  danger?: boolean;
  last?: boolean;
}) {
  return (
    <PressableScale
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: spacing[4],
        paddingVertical: 16,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.line,
      }}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={danger ? { color: colors.heart } : undefined} variant="button">
          {label}
        </Text>
        <Text tone="muted" variant="labelSm">
          {body}
        </Text>
      </View>
      <ChevronRight color={danger ? colors.heart : colors.faint} size={18} strokeWidth={1.75} />
    </PressableScale>
  );
}
