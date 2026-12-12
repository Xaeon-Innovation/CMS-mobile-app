import { CalendarPlus, Pencil, Trash2 } from 'lucide-react-native';
import { useRef } from 'react';
import { View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';

import { Avatar } from '@/components/ui/Avatar';
import { Pill } from '@/components/ui/Pill';
import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useFamilyCopy } from '@/features/family/copy';
import { memberSubtitle, pointsLabel } from '@/features/family/format';
import type { FamilyMember } from '@/features/family/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, layout, shadow, spacing } from '@/theme/tokens';

type MemberRowProps = {
  member: FamilyMember;
  onPress: () => void;
  onBook: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onResendInvite?: () => void;
  onCancelInvite?: () => void;
};

export function MemberRow({
  member,
  onPress,
  onBook,
  onEdit,
  onRemove,
  onResendInvite,
  onCancelInvite,
}: MemberRowProps) {
  const text = useFamilyCopy();
  const locale = useLocaleStore((s) => s.locale);
  const swipeRef = useRef<Swipeable>(null);
  const isOwner = member.relation === 'self';
  const invitePending = member.inviteStatus === 'pending';

  const renderRightActions = () => {
    if (isOwner) return null;
    return (
      <PressableScale
        accessibilityLabel={text.removeConfirm}
        onPress={() => {
          swipeRef.current?.close();
          onRemove();
        }}
        style={{
          width: 76,
          marginStart: 8,
          borderRadius: 22,
          backgroundColor: colors.heart,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Trash2 color={colors.white} size={22} strokeWidth={1.75} />
      </PressableScale>
    );
  };

  return (
    <Swipeable
      enabled={!isOwner}
      overshootRight={false}
      ref={swipeRef}
      renderRightActions={renderRightActions}
    >
      <PressableScale
        onPress={onPress}
        style={{
          backgroundColor: colors.surface,
          borderRadius: 22,
          padding: spacing[4],
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          ...shadow.card,
        }}
      >
        <Avatar name={member.fullName} photoUrl={member.photoUrl} size={50} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text numberOfLines={1} variant="button">
            {member.fullName}
          </Text>
          {isOwner ? (
            <Text style={{ color: colors.primary }} variant="labelSm">
              {text.accountOwner}
            </Text>
          ) : (
            <Text tone="muted" variant="labelSm">
              {memberSubtitle(member, text)}
            </Text>
          )}
          <View className="flex-row flex-wrap items-center" style={{ gap: 6, marginTop: 2 }}>
            <Pill label={pointsLabel(member.points, locale)} tone="gold" />
            {invitePending ? <Pill label={text.invitePending} tone="mist" /> : null}
          </View>
          {invitePending ? (
            <View className="flex-row" style={{ gap: 12, marginTop: 4 }}>
              <PressableScale onPress={onResendInvite}>
                <Text tone="primary" variant="labelSm">
                  {text.resendInvite}
                </Text>
              </PressableScale>
              <PressableScale onPress={onCancelInvite}>
                <Text tone="heart" variant="labelSm">
                  {text.cancelInvite}
                </Text>
              </PressableScale>
            </View>
          ) : null}
        </View>
        <View className="flex-row items-center" style={{ gap: 8 }}>
          <RoundAction
            accessibilityLabel={text.book}
            icon={CalendarPlus}
            onPress={onBook}
          />
          {!isOwner ? (
            <RoundAction accessibilityLabel={text.edit} icon={Pencil} onPress={onEdit} />
          ) : null}
        </View>
      </PressableScale>
    </Swipeable>
  );
}

function RoundAction({
  icon: Icon,
  onPress,
  accessibilityLabel,
}: {
  icon: typeof CalendarPlus;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  return (
    <PressableScale
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={{
        width: layout.iconButton,
        height: layout.iconButton,
        borderRadius: layout.iconButton / 2,
        backgroundColor: colors.surface2,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon color={colors.ink} size={16} strokeWidth={1.75} />
    </PressableScale>
  );
}
