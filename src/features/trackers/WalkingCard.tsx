import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { Text } from '@/components/ui/Text';
import { readStepsBetween } from '@/features/home/health';
import { useTrackersCopy } from '@/features/trackers/copy';
import { formatStepsValue, isSameDay, percentOfGoal, toDateKey, weekdayLetter } from '@/features/trackers/format';
import type { WalkingData } from '@/features/trackers/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, shadow } from '@/theme/tokens';

export function WalkingCard({
  data,
  selectedDay,
  weekDays,
  onRequestPermission,
}: {
  data: WalkingData;
  selectedDay: Date;
  weekDays: Date[];
  onRequestPermission: () => void;
}) {
  const text = useTrackersCopy();
  const locale = useLocaleStore((state) => state.locale);
  const [liveWeek, setLiveWeek] = useState<number[] | null>(null);
  const bars = liveWeek ?? data.weekSteps;
  const max = Math.max(data.goal, ...bars, 1);

  useEffect(() => {
    let active = true;
    Promise.all(
      weekDays.map(async (day) => {
        const start = new Date(day);
        start.setHours(0, 0, 0, 0);
        const end = isSameDay(day, new Date()) ? new Date() : new Date(day);
        if (!isSameDay(day, new Date())) end.setHours(23, 59, 59, 999);
        return readStepsBetween(start, end);
      }),
    ).then((values) => {
      if (!active) return;
      if (values.every((value) => value == null)) {
        setLiveWeek(null);
        return;
      }
      setLiveWeek(values.map((value, index) => value ?? data.weekSteps[index] ?? 0));
    });
    return () => {
      active = false;
    };
  }, [data.weekSteps, weekDays]);

  const selectedIndex = weekDays.findIndex((day) => toDateKey(day) === toDateKey(selectedDay));
  const displaySteps = liveWeek?.[selectedIndex] ?? data.steps;

  return (
    <View style={cardStyle}>
      <View className="flex-row items-center justify-between">
        <Text variant="title">{text.walking}</Text>
        <Pill label={text.ofGoal(percentOfGoal(displaySteps, data.goal))} tone="mist" />
      </View>
      <View className="flex-row items-end" style={{ gap: 8 }}>
        <Text variant="numeral">{formatStepsValue(displaySteps, locale)}</Text>
        <Text style={{ marginBottom: 8 }} tone="muted" variant="label">
          {text.steps}
        </Text>
      </View>

      <View className="flex-row items-end justify-between" style={{ height: 96, gap: 6 }}>
        {weekDays.map((day, index) => {
          const value = bars[index] ?? 0;
          const height = Math.max(8, (value / max) * 80);
          const selected = index === selectedIndex;
          return (
            <View key={day.toISOString()} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <View
                style={{
                  width: '100%',
                  maxWidth: 28,
                  height,
                  borderRadius: 10,
                  backgroundColor: selected ? colors.primary : colors.primaryTint,
                }}
              />
              <Text tone={selected ? 'primary' : 'muted'} variant="labelSm">
                {weekdayLetter(day, locale)}
              </Text>
            </View>
          );
        })}
      </View>

      <Button label={text.syncHealth} onPress={onRequestPermission} size="sm" variant="soft" />
    </View>
  );
}

const cardStyle = {
  backgroundColor: colors.surface,
  borderRadius: radius.card,
  padding: 16,
  gap: 14,
  ...shadow.card,
} as const;
