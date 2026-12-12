import { View } from 'react-native';

import { Avatar } from '@/components/ui/Avatar';
import { Text } from '@/components/ui/Text';
import { useFamilyCopy } from '@/features/family/copy';
import type { FamilyMember } from '@/features/family/types';
import { formatPoints } from '@/features/profile/format';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

type FamilySummaryCardProps = {
  totalPoints: number;
  memberCount: number;
  totalVisits: number;
  members: FamilyMember[];
};

export function FamilySummaryCard({
  totalPoints,
  memberCount,
  totalVisits,
  members,
}: FamilySummaryCardProps) {
  const text = useFamilyCopy();
  const locale = useLocaleStore((s) => s.locale);
  const stack = members.slice(0, 4);

  return (
    <View
      style={{
        backgroundColor: colors.primarySoft,
        borderRadius: 22,
        padding: spacing[5],
        gap: 10,
        ...shadow.card,
      }}
    >
      <Text
        tone="primary"
        variant="labelSm"
        style={{ letterSpacing: 1.4, textTransform: 'uppercase' }}
      >
        {text.familyPoints}
      </Text>
      <View className="flex-row items-end justify-between">
        <View style={{ gap: 4, flex: 1 }}>
          <Text variant="numeralLg" style={{ color: colors.deep }}>
            {formatPoints(totalPoints, locale)}
          </Text>
          <Text tone="muted" variant="bodySm">
            {text.membersVisits(memberCount, totalVisits)}
          </Text>
        </View>
        <View className="flex-row items-center" style={{ paddingEnd: 8 }}>
          {stack.map((member, index) => (
            <View
              key={member.id}
              style={{
                marginStart: index === 0 ? 0 : -12,
                zIndex: stack.length - index,
                borderRadius: radius.pill,
                borderWidth: 2,
                borderColor: colors.primarySoft,
              }}
            >
              <Avatar name={member.fullName} photoUrl={member.photoUrl} size={40} />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
