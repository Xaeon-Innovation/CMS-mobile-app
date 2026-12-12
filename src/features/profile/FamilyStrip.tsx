import { Plus } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';

import { Avatar } from '@/components/ui/Avatar';
import { Pill } from '@/components/ui/Pill';
import { PressableScale } from '@/components/ui/PressableScale';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Text } from '@/components/ui/Text';
import { useProfileCopy } from '@/features/profile/copy';
import { formatPoints } from '@/features/profile/format';
import type { ProfileMember } from '@/features/profile/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

type FamilyStripProps = {
  members: ProfileMember[];
  onManage: () => void;
  onAdd: () => void;
  onMemberPress?: (member: ProfileMember) => void;
};

export function FamilyStrip({ members, onManage, onAdd, onMemberPress }: FamilyStripProps) {
  const text = useProfileCopy();
  const locale = useLocaleStore((state) => state.locale);
  const family = members.filter((member) => !member.isYou);

  return (
    <View style={{ gap: 12 }}>
      <SectionHeader actionLabel={text.manage} onSeeAll={onManage} title={text.familyMembers} />
      <ScrollView
        horizontal
        contentContainerStyle={{ gap: 10, paddingVertical: 2 }}
        showsHorizontalScrollIndicator={false}
      >
        {family.map((member) => (
          <PressableScale
            key={member.id}
            accessibilityLabel={member.name}
            onPress={() => onMemberPress?.(member)}
            style={{
              width: 118,
              borderRadius: 20,
              backgroundColor: colors.surface,
              padding: spacing[3],
              gap: 8,
              ...shadow.card,
            }}
          >
            <Avatar name={member.name} size={40} />
            <View style={{ gap: 2 }}>
              <Text numberOfLines={1} variant="label">
                {member.firstName}
              </Text>
              <Text numberOfLines={1} tone="muted" variant="labelSm">
                {text.relations[member.relation]}
              </Text>
            </View>
            <Pill
              label={`${formatPoints(member.lifetimePoints, locale)} pts`}
              tone="gold"
            />
          </PressableScale>
        ))}

        <PressableScale
          accessibilityLabel={text.add}
          onPress={onAdd}
          style={{
            width: 118,
            minHeight: 132,
            borderRadius: 20,
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: colors.line,
            backgroundColor: colors.surface2,
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            padding: spacing[3],
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: radius.pill,
              backgroundColor: colors.primarySoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Plus color={colors.primary} size={20} strokeWidth={2} />
          </View>
          <Text tone="primary" variant="label">
            {text.add}
          </Text>
        </PressableScale>
      </ScrollView>
    </View>
  );
}
