import { ScrollView, View } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { dayNumber, isSameDay, weekdayShort } from '@/features/trackers/format';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, shadow } from '@/theme/tokens';

export function DayStrip({
  days,
  selected,
  onSelect,
}: {
  days: Date[];
  selected: Date;
  onSelect: (day: Date) => void;
}) {
  const locale = useLocaleStore((state) => state.locale);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {days.map((day) => {
        const active = isSameDay(day, selected);
        return (
          <PressableScale
            key={day.toISOString()}
            accessibilityLabel={`${weekdayShort(day, locale)} ${dayNumber(day, locale)}`}
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(day)}
            style={{
              width: 52,
              paddingVertical: 10,
              borderRadius: 18,
              backgroundColor: active ? colors.deep : colors.surface,
              alignItems: 'center',
              gap: 4,
              ...(active ? {} : shadow.card),
            }}
          >
            <Text tone={active ? 'white' : 'muted'} variant="labelSm">
              {weekdayShort(day, locale)}
            </Text>
            <Text tone={active ? 'white' : 'ink'} variant="title">
              {dayNumber(day, locale)}
            </Text>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}
