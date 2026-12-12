import { router } from 'expo-router';
import { Bell, Sparkles } from 'lucide-react-native';
import { View } from 'react-native';

import { Avatar } from '@/components/ui/Avatar';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { greetingFor, useHomeCopy } from '@/features/home/copy';
import { pushRoute } from '@/features/home/navigate';
import { formatPoints } from '@/features/home/format';
import type { HomeMember } from '@/features/home/types';
import { useUnreadCountQuery } from '@/features/notifications/queries';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, layout, radius } from '@/theme/tokens';

export function HomeHeader({ member }: { member: HomeMember }) {
  const text = useHomeCopy();
  const locale = useLocaleStore((state) => state.locale);
  const greeting = greetingFor(new Date(), locale, text);
  const unread = useUnreadCountQuery().data?.count ?? 0;
  const hasUnread = unread > 0 || member.unreadNotifications;

  return (
    <View className="flex-row items-center" style={{ gap: 12 }}>
      <Avatar name={member.name} size={40} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text tone="muted" variant="labelSm">
          {greeting}
        </Text>
        <Text variant="button">{member.firstName}</Text>
      </View>
      <PressableScale
        accessibilityLabel={formatPoints(member.points, locale, text.points)}
        onPress={() => router.push('/profile')}
        style={{
          minHeight: layout.touch,
          paddingHorizontal: 12,
          borderRadius: radius.pill,
          backgroundColor: colors.goldSoft,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <Sparkles color={colors.gold} size={14} strokeWidth={2} />
        <Text tone="gold" variant="label">
          {formatPoints(member.points, locale, text.points)}
        </Text>
      </PressableScale>
      <IconButton
        accessibilityLabel={text.notifications}
        badgeCount={unread > 0 ? unread : undefined}
        dot={hasUnread && unread === 0}
        icon={Bell}
        onPress={() => pushRoute('/notifications')}
      />
    </View>
  );
}
