import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, shadow } from '@/theme/tokens';

type CardProps = {
  children: ReactNode;
  selected?: boolean;
  variant?: 'card' | 'hero';
  style?: StyleProp<ViewStyle>;
};

export function Card({ children, selected = false, variant = 'card', style }: CardProps) {
  return (
    <View
      className="bg-surface"
      style={[
        {
          borderRadius: variant === 'hero' ? radius.hero : radius.card,
          padding: 16,
          borderWidth: selected ? 1.5 : 0,
          borderColor: selected ? colors.primary : 'transparent',
          ...shadow.card,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
