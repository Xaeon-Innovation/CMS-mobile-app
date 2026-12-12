import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '@/theme/tokens';

const SIZE = 220;

export function ScanFrame({ children }: { children: ReactNode }) {
  return (
    <View style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
      <Corner style={{ top: 0, start: 0, borderTopWidth: 3, borderStartWidth: 3 }} />
      <Corner style={{ top: 0, end: 0, borderTopWidth: 3, borderEndWidth: 3 }} />
      <Corner style={{ bottom: 0, start: 0, borderBottomWidth: 3, borderStartWidth: 3 }} />
      <Corner style={{ bottom: 0, end: 0, borderBottomWidth: 3, borderEndWidth: 3 }} />
      {children}
      <ScanLine />
    </View>
  );
}

function Corner({ style }: { style: ViewStyle }) {
  return (
    <View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          width: 28,
          height: 28,
          borderColor: colors.primary,
          borderRadius: 4,
        },
        style,
      ]}
    />
  );
}

function ScanLine() {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    progress.value = withRepeat(
      withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [progress, reducedMotion]);

  const lineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: progress.value * (SIZE - 24) }],
    opacity: reducedMotion ? 0 : 0.75,
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top: 8,
          start: 16,
          end: 16,
          height: 2,
          borderRadius: 2,
          backgroundColor: colors.primary,
        },
        lineStyle,
      ]}
    />
  );
}
