import { useEffect } from 'react';
import { I18nManager, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { motion } from '@/theme/motion';
import { colors, shadow } from '@/theme/tokens';

const WIDTH = 52;
const HEIGHT = 32;
const THUMB = 26;
const PAD = 3;
const TRAVEL = WIDTH - THUMB - PAD * 2;

type ToggleProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
};

export function Toggle({ value, onValueChange, accessibilityLabel }: ToggleProps) {
  const reducedMotion = useReducedMotion();
  const offset = useSharedValue(value ? TRAVEL : 0);

  useEffect(() => {
    const target = value ? TRAVEL : 0;
    offset.value = reducedMotion
      ? target
      : withTiming(target, { duration: motion.pressDuration, easing: motion.easing });
  }, [offset, reducedMotion, value]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (I18nManager.isRTL ? -1 : 1) * offset.value }],
  }));

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      aria-checked={value}
      onPress={() => onValueChange(!value)}
      style={{
        width: WIDTH,
        height: HEIGHT,
        borderRadius: 999,
        backgroundColor: value ? colors.primary : colors.primaryTint,
        justifyContent: 'center',
        padding: PAD,
      }}
    >
      <Animated.View
        style={[
          {
            width: THUMB,
            height: THUMB,
            borderRadius: THUMB / 2,
            backgroundColor: colors.surface,
            ...shadow.icon,
          },
          thumbStyle,
        ]}
      />
    </Pressable>
  );
}
