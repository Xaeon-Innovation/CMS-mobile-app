import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { colors, shadow } from '@/theme/tokens';

function Dot({ delay }: { delay: number }) {
  const reduced = useReducedMotion();
  const y = useSharedValue(0);

  useEffect(() => {
    if (reduced) return;
    y.value = withDelay(
      delay,
      withRepeat(
        withSequence(withTiming(-4, { duration: 280 }), withTiming(0, { duration: 280 })),
        -1,
        false,
      ),
    );
  }, [delay, reduced, y]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          width: 7,
          height: 7,
          borderRadius: 4,
          backgroundColor: colors.faint,
        },
        style,
      ]}
    />
  );
}

export function TypingIndicator() {
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: colors.surface,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 18,
        borderBottomStartRadius: 6,
        ...shadow.card,
      }}
    >
      <Dot delay={0} />
      <Dot delay={120} />
      <Dot delay={240} />
    </View>
  );
}
