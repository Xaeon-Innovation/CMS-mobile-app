import type { LucideIcon } from 'lucide-react-native';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { colors, layout, shadow } from '@/theme/tokens';

type IconButtonProps = {
  icon: LucideIcon;
  accessibilityLabel: string;
  onPress?: () => void;
  dot?: boolean;
  badgeCount?: number;
  style?: StyleProp<ViewStyle>;
};

export function IconButton({
  icon: Icon,
  accessibilityLabel,
  onPress,
  dot = false,
  badgeCount,
  style,
}: IconButtonProps) {
  const showBadge = typeof badgeCount === 'number' && badgeCount > 0;

  return (
    <PressableScale
      accessibilityLabel={accessibilityLabel}
      hitSlop={Math.max(0, (layout.touch - layout.iconButton) / 2)}
      onPress={onPress}
      style={[
        {
          width: layout.touch,
          height: layout.touch,
          borderRadius: layout.touch / 2,
          backgroundColor: colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
          ...shadow.icon,
        },
        style,
      ]}
    >
      <Icon color={colors.ink} size={18} strokeWidth={1.75} />
      {showBadge ? (
        <View
          style={{
            position: 'absolute',
            top: 2,
            end: 2,
            minWidth: 16,
            height: 16,
            paddingHorizontal: 4,
            borderRadius: 8,
            backgroundColor: colors.heart,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: colors.white, fontSize: 10, lineHeight: 12 }} variant="labelSm">
            {badgeCount > 99 ? '99+' : String(badgeCount)}
          </Text>
        </View>
      ) : dot ? (
        <View
          style={{
            position: 'absolute',
            top: 6,
            end: 6,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.heart,
          }}
        />
      ) : null}
    </PressableScale>
  );
}
