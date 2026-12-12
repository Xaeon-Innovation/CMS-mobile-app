import { ScrollView } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { colors, layout, radius } from '@/theme/tokens';

export type ChipOption = {
  value: string;
  label: string;
};

type ChipGroupProps = {
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
};

export function ChipGroup({ options, value, onChange }: ChipGroupProps) {
  return (
    <ScrollView
      horizontal
      contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
      showsHorizontalScrollIndicator={false}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <PressableScale
            key={option.value}
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            aria-selected={selected}
            onPress={() => onChange(option.value)}
            style={{
              minHeight: layout.touch,
              paddingHorizontal: 16,
              borderRadius: radius.pill,
              backgroundColor: selected ? colors.deep : colors.surface2,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text tone={selected ? 'white' : 'ink'} variant="label">
              {option.label}
            </Text>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}
