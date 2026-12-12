import { useEffect } from 'react';
import { LayoutChangeEvent, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { motion } from '@/theme/motion';
import { colors, radius } from '@/theme/tokens';

type Option<T extends string> = { value: T; label: string };

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: [Option<T>, Option<T>];
  value: T;
  onChange: (value: T) => void;
}) {
  const width = useSharedValue(0);
  const index = useSharedValue(options.findIndex((option) => option.value === value));

  useEffect(() => {
    index.value = withSpring(options.findIndex((option) => option.value === value), motion.sheetSpring);
  }, [index, options, value]);

  const thumbStyle = useAnimatedStyle(() => {
    const half = Math.max(0, (width.value - 8) / 2);
    return {
      width: half,
      left: 4 + index.value * half,
    };
  });

  const onLayout = (event: LayoutChangeEvent) => {
    width.value = event.nativeEvent.layout.width;
  };

  return (
    <View
      onLayout={onLayout}
      style={{
        height: 44,
        borderRadius: radius.pill,
        backgroundColor: colors.surface2,
        padding: 4,
        flexDirection: 'row',
        position: 'relative',
      }}
    >
      <Animated.View
        style={[
          {
            position: 'absolute',
            top: 4,
            bottom: 4,
            borderRadius: radius.pill,
            backgroundColor: colors.surface,
          },
          thumbStyle,
        ]}
      />
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <PressableScale
            key={option.value}
            accessibilityLabel={option.label}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            containerStyle={{ flex: 1 }}
            onPress={() => onChange(option.value)}
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1,
              height: '100%',
            }}
          >
            <Text tone={selected ? 'ink' : 'muted'} variant="label">
              {option.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}
