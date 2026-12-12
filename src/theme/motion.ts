import { Easing } from 'react-native-reanimated';

export const motion = {
  pressDuration: 220,
  pressScale: 0.97,
  fadeDuration: 220,
  easing: Easing.out(Easing.cubic),
  sheetSpring: {
    damping: 22,
    stiffness: 240,
    mass: 0.8,
  },
} as const;
