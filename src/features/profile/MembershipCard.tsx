import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useProfileCopy } from '@/features/profile/copy';
import {
  cardGradients,
  formatPoints,
  membershipMeta,
  tierForPoints,
  tierLabel,
} from '@/features/profile/format';
import type { ProfileMember, TierThresholds } from '@/features/profile/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, shadow, spacing } from '@/theme/tokens';

type MembershipCardProps = {
  member: ProfileMember;
  thresholds: TierThresholds;
  qrValue: string;
  onPress?: () => void;
};

export function MembershipCard({ member, thresholds, qrValue, onPress }: MembershipCardProps) {
  const text = useProfileCopy();
  const locale = useLocaleStore((state) => state.locale);
  const tier = tierForPoints(member.lifetimePoints, thresholds);
  const gradient = member.isYou ? cardGradients.self : cardGradients.family;

  return (
    <PressableScale
      accessibilityLabel={tierLabel(tier, text)}
      onPress={onPress}
      style={{
        height: 208,
        borderRadius: 26,
        overflow: 'hidden',
        ...shadow.card,
      }}
    >
      <LinearGradient
        colors={[...gradient]}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={{ flex: 1, padding: spacing[5] }}
      >
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: -36,
            end: -28,
            width: 140,
            height: 140,
            borderRadius: 70,
            backgroundColor: 'rgba(255,255,255,0.14)',
          }}
        />
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            bottom: -48,
            start: -32,
            width: 160,
            height: 160,
            borderRadius: 80,
            backgroundColor: 'rgba(184,145,90,0.35)',
          }}
        />

        <View className="flex-row items-start justify-between">
          <Text
            tone="white"
            variant="labelSm"
            style={{ letterSpacing: 1.6, opacity: 0.88, textTransform: 'uppercase' }}
          >
            {tierLabel(tier, text)}
          </Text>
          <Text tone="white" variant="title" style={{ opacity: 0.28 }}>
            M
          </Text>
        </View>

        <Text
          numberOfLines={2}
          tone="white"
          variant="display"
          style={{ fontSize: 22, lineHeight: 28, marginTop: 10, maxWidth: '72%' }}
        >
          {member.name}
        </Text>

        <Text tone="white" variant="labelSm" style={{ opacity: 0.72, marginTop: 4 }}>
          {membershipMeta(member, text)}
        </Text>

        <View className="flex-row items-end justify-between" style={{ marginTop: 'auto' }}>
          <View className="flex-row" style={{ gap: 18 }}>
            <View style={{ gap: 2 }}>
              <Text tone="white" variant="labelSm" style={{ opacity: 0.65 }}>
                {text.points}
              </Text>
              <Text tone="white" variant="title">
                {formatPoints(member.lifetimePoints, locale)}
              </Text>
            </View>
            <View style={{ gap: 2 }}>
              <Text tone="white" variant="labelSm" style={{ opacity: 0.65 }}>
                {text.visits}
              </Text>
              <Text tone="white" variant="title">
                {formatPoints(member.visitCount, locale)}
              </Text>
            </View>
          </View>

          <View
            style={{
              width: 84,
              height: 84,
              borderRadius: 18,
              backgroundColor: colors.white,
              alignItems: 'center',
              justifyContent: 'center',
              padding: 8,
            }}
          >
            <QRCode
              backgroundColor={colors.white}
              color={colors.ink}
              ecl="M"
              size={68}
              value={qrValue || member.membershipNo}
            />
          </View>
        </View>
      </LinearGradient>
    </PressableScale>
  );
}
