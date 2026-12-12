import type { LucideIcon } from 'lucide-react-native';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { colors, layout, radius, shadow } from '@/theme/tokens';

export type ButtonVariant = 'primary' | 'soft' | 'ghost' | 'white' | 'glass';
export type ButtonSize = 'md' | 'sm';

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  disabled?: boolean;
  fill?: boolean;
  style?: StyleProp<ViewStyle>;
};

const backgrounds: Record<ButtonVariant, string> = {
  primary: colors.primary,
  soft: colors.primarySoft,
  ghost: 'transparent',
  white: colors.surface,
  glass: colors.glass,
};

const foregrounds = {
  primary: 'white',
  soft: 'primary',
  ghost: 'primary',
  white: 'ink',
  glass: 'white',
} as const;

const iconColors: Record<ButtonVariant, string> = {
  primary: colors.white,
  soft: colors.primary,
  ghost: colors.primary,
  white: colors.ink,
  glass: colors.white,
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  disabled = false,
  fill = false,
  style,
}: ButtonProps) {
  const isMd = size === 'md';
  const stretch = isMd || fill;

  return (
    <PressableScale
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      containerStyle={stretch ? { alignSelf: 'stretch' } : { alignSelf: 'flex-start' }}
      disabled={disabled}
      onPress={onPress}
      style={[
        {
          minHeight: isMd ? layout.buttonHeight : layout.touch,
          height: isMd ? layout.buttonHeight : undefined,
          paddingHorizontal: isMd ? 20 : 16,
          borderRadius: radius.pill,
          backgroundColor: backgrounds[variant],
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.4 : 1,
          borderWidth: variant === 'glass' ? 1 : 0,
          borderColor: variant === 'glass' ? colors.glassLine : 'transparent',
        },
        variant === 'primary' && !disabled ? shadow.glow : null,
        variant === 'white' ? shadow.card : null,
        style,
      ]}
    >
      <View className="flex-row items-center" style={{ gap: 8 }}>
        {Icon ? <Icon color={iconColors[variant]} size={18} strokeWidth={2} /> : null}
        <Text tone={foregrounds[variant]} variant="button">
          {label}
        </Text>
      </View>
    </PressableScale>
  );
}
