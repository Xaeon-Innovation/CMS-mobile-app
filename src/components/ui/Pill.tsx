import { View, type StyleProp, type ViewStyle } from 'react-native';

import { Text, type TextTone } from '@/components/ui/Text';
import { colors, radius } from '@/theme/tokens';

export type PillTone = 'mist' | 'gold' | 'grey' | 'red' | 'glass';

type PillProps = {
  label: string;
  tone?: PillTone;
  style?: StyleProp<ViewStyle>;
};

const backgrounds: Record<PillTone, string> = {
  mist: colors.primarySoft,
  gold: colors.goldSoft,
  grey: colors.surface2,
  red: colors.heartSoft,
  glass: colors.glass,
};

const tones: Record<PillTone, TextTone> = {
  mist: 'primary',
  gold: 'gold',
  grey: 'muted',
  red: 'heart',
  glass: 'white',
};

export function Pill({ label, tone = 'mist', style }: PillProps) {
  return (
    <View
      style={[
        {
          alignSelf: 'flex-start',
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: radius.pill,
          backgroundColor: backgrounds[tone],
          borderWidth: tone === 'glass' ? 1 : 0,
          borderColor: tone === 'glass' ? colors.glassLine : 'transparent',
        },
        style,
      ]}
    >
      <Text tone={tones[tone]} variant="labelSm">
        {label}
      </Text>
    </View>
  );
}
