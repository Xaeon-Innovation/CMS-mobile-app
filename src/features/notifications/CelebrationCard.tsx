import { LinearGradient } from 'expo-linear-gradient';
import { Trophy } from 'lucide-react-native';
import { View } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useNotificationsCopy } from '@/features/notifications/copy';
import { localizedBody, localizedTitle } from '@/features/notifications/format';
import type { NotificationItem } from '@/features/notifications/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, shadow } from '@/theme/tokens';

type Props = {
  item: NotificationItem;
  onPress: () => void;
};

export function CelebrationCard({ item, onPress }: Props) {
  const text = useNotificationsCopy();
  const locale = useLocaleStore((s) => s.locale);

  return (
    <PressableScale accessibilityLabel={localizedTitle(item, locale)} onPress={onPress}>
      <LinearGradient
        colors={['#C9A36A', '#B8915A', '#9A7344']}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={{
          borderRadius: radius.card,
          padding: 18,
          overflow: 'hidden',
          ...shadow.card,
        }}
      >
        <View
          style={{
            position: 'absolute',
            top: -30,
            end: -20,
            width: 100,
            height: 100,
            borderRadius: 50,
            backgroundColor: 'rgba(255,255,255,0.12)',
          }}
        />
        <View className="flex-row items-center" style={{ gap: 12 }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: 'rgba(255,255,255,0.22)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Trophy color={colors.white} size={22} strokeWidth={1.75} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text tone="white" variant="display" style={{ fontSize: 24, lineHeight: 30 }}>
              {localizedTitle(item, locale) || text.celebrationTitle}
            </Text>
            <Text style={{ opacity: 0.92 }} tone="white" variant="label">
              {localizedBody(item, locale) || text.celebrationBody}
            </Text>
          </View>
        </View>
      </LinearGradient>
    </PressableScale>
  );
}
