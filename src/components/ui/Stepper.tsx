import { View } from 'react-native';

import { colors, radius } from '@/theme/tokens';

type StepperProps = {
  current: 0 | 1 | 2;
};

export function Stepper({ current }: StepperProps) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 1, max: 3, now: current + 1 }}
      className="flex-row"
      style={{ gap: 6 }}
    >
      {[0, 1, 2].map((index) => (
        <View
          key={index}
          style={{
            flex: 1,
            height: 4,
            borderRadius: radius.pill,
            backgroundColor: index <= current ? colors.primary : colors.primaryTint,
          }}
        />
      ))}
    </View>
  );
}
