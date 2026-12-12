import { router } from 'expo-router';
import { ChevronLeft, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Avatar } from '@/components/ui/Avatar';
import { IconButton } from '@/components/ui/IconButton';
import { Pill } from '@/components/ui/Pill';
import { PressableScale } from '@/components/ui/PressableScale';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { AddFamilySheet } from '@/features/profile/AddFamilySheet';
import { useProfileCopy } from '@/features/profile/copy';
import { formatPoints } from '@/features/profile/format';
import { useProfileQuery } from '@/features/profile/queries';
import { mirrorStyle } from '@/lib/direction';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, layout, shadow, spacing } from '@/theme/tokens';

export function FamilyScreen() {
  const text = useProfileCopy();
  const locale = useLocaleStore((state) => state.locale);
  const profile = useProfileQuery();
  const [addOpen, setAddOpen] = useState(false);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/profile');
  };

  const family = profile.data?.family ?? [];

  return (
    <Screen
      onRefresh={() => {
        void profile.refetch();
      }}
      refreshing={profile.isRefetching && !profile.isPending}
      style={{ gap: spacing[4] }}
    >
      <View className="flex-row items-center" style={{ minHeight: layout.iconButton, gap: 12 }}>
        <PressableScale
          accessibilityLabel={text.close}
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
          {text.familyTitle}
        </Text>
        <IconButton accessibilityLabel={text.add} icon={Plus} onPress={() => setAddOpen(true)} />
      </View>

      <Text tone="muted" variant="bodySm">
        {text.familyBody}
      </Text>

      {profile.isPending && !profile.data ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
      ) : (
        <View style={{ gap: 10 }}>
          {family.map((member) => (
            <PressableScale
              key={member.id}
              onPress={() => router.push({ pathname: '/card', params: { memberId: member.id } })}
              style={{
                backgroundColor: colors.surface,
                borderRadius: 20,
                padding: spacing[4],
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                ...shadow.card,
              }}
            >
              <Avatar name={member.name} size={40} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="button">{member.name}</Text>
                <Text tone="muted" variant="labelSm">
                  {text.relations[member.relation]} · {member.membershipNo}
                </Text>
              </View>
              <Pill label={`${formatPoints(member.lifetimePoints, locale)} pts`} tone="gold" />
            </PressableScale>
          ))}
        </View>
      )}

      <AddFamilySheet onClose={() => setAddOpen(false)} visible={addOpen} />
    </Screen>
  );
}
