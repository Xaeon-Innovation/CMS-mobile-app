import { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/Text';
import { openNotificationRoute } from '@/features/notifications/delivery/deep-link';
import { useNotificationsStore } from '@/features/notifications/store';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

export function ForegroundBanner() {
  const insets = useSafeAreaInsets();
  const banner = useNotificationsStore((s) => s.foregroundBanner);
  const hide = useNotificationsStore((s) => s.hideForegroundBanner);
  const translateY = useSharedValue(-120);

  useEffect(() => {
    if (!banner) {
      translateY.value = withTiming(-120, { duration: 200 });
      return;
    }
    translateY.value = withTiming(0, { duration: 260 });
    const timer = setTimeout(() => hide(), 4200);
    return () => clearTimeout(timer);
  }, [banner, hide, translateY]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!banner) return null;

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          top: insets.top + 8,
          left: spacing.screen,
          right: spacing.screen,
          zIndex: 120,
        },
        style,
      ]}
    >
      <Pressable
        onPress={() => {
          openNotificationRoute({ route: banner.route, params: banner.params });
          hide();
        }}
        style={{
          backgroundColor: colors.deep,
          borderRadius: radius.card,
          padding: 14,
          gap: 4,
          ...shadow.card,
        }}
      >
        <Text numberOfLines={1} tone="white" variant="label">
          {banner.title}
        </Text>
        <Text numberOfLines={2} style={{ opacity: 0.85 }} tone="white" variant="labelSm">
          {banner.body}
        </Text>
      </Pressable>
    </Animated.View>
  );
}
