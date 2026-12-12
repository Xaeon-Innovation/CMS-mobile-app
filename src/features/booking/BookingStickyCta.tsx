import type { ReactNode } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme/tokens';

type BookingStickyCtaProps = {
  children: ReactNode;
};

export function BookingStickyCta({ children }: BookingStickyCtaProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}
    >
      <LinearGradient
        colors={['rgba(247,245,239,0)', colors.cream]}
        style={{ height: 28 }}
      />
      <View
        style={{
          backgroundColor: colors.cream,
          paddingHorizontal: spacing.screen,
          paddingBottom: Math.max(insets.bottom, 12) + 8,
          paddingTop: 4,
        }}
      >
        {children}
      </View>
    </View>
  );
}
