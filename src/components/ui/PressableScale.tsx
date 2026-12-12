import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { motion } from '@/theme/motion';

type PressableScaleProps = PressableProps & {
  children: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
};

export function PressableScale({
  children,
  disabled,
  onPressIn,
  onPressOut,
  style,
  containerStyle,
  ...rest
}: PressableScaleProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[containerStyle, animatedStyle]}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPressIn={(event) => {
          if (!disabled && !reducedMotion) {
            scale.value = withTiming(motion.pressScale, {
              duration: motion.pressDuration,
              easing: motion.easing,
            });
          }
          onPressIn?.(event);
        }}
        onPressOut={(event) => {
          scale.value = withTiming(1, {
            duration: motion.pressDuration,
            easing: motion.easing,
          });
          onPressOut?.(event);
        }}
        style={style}
        {...rest}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
