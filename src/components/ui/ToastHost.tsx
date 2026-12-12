import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/Text';
import { useToastStore } from '@/stores/toast-store';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

export function ToastHost() {
  const insets = useSafeAreaInsets();
  const message = useToastStore((state) => state.message);
  const action = useToastStore((state) => state.action);
  const hide = useToastStore((state) => state.hide);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (!message) {
      opacity.value = withTiming(0, { duration: 160 });
      return;
    }
    opacity.value = withTiming(1, { duration: 180 });
    const timer = setTimeout(() => hide(), action ? 4800 : 3200);
    return () => clearTimeout(timer);
  }, [action, hide, message, opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  if (!message) return null;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        {
          position: 'absolute',
          left: spacing.screen,
          right: spacing.screen,
          bottom: insets.bottom + 24,
          zIndex: 100,
        },
        style,
      ]}
    >
      <View
        style={{
          backgroundColor: colors.deep,
          borderRadius: radius.card,
          paddingHorizontal: 16,
          paddingVertical: 14,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          ...shadow.card,
        }}
      >
        <Text style={{ flex: 1 }} tone="white" variant="bodySm">
          {message}
        </Text>
        {action ? (
          <Pressable
            accessibilityLabel={action.label}
            onPress={() => {
              action.onPress();
              hide();
            }}
            style={{ paddingHorizontal: 4, paddingVertical: 2 }}
          >
            <Text tone="gold" variant="label">
              {action.label}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}
