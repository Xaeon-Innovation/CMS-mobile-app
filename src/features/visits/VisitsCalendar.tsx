import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Pill } from '@/components/ui/Pill';
import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useVisitsCopy } from '@/features/visits/copy';
import {
  dotsForDay,
  groupVisitsByDate,
  isPastDay,
  isSameDay,
  monthGrid,
  monthTitle,
  selectedDayTitle,
  toDateKey,
  weekdayHeaders,
} from '@/features/visits/format';
import { VisitRow } from '@/features/visits/VisitRow';
import { DEFAULT_WEEK_START, type Visit, type WeekStartDay } from '@/features/visits/types';
import { mirrorStyle } from '@/lib/direction';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, shadow } from '@/theme/tokens';

const CELL = 38;

const dotColor = {
  upcoming: colors.primary,
  past: colors.faint,
  offer: colors.gold,
} as const;

export function VisitsCalendar({
  visits,
  month,
  selected,
  onMonthChange,
  onSelectDay,
  weekStart = DEFAULT_WEEK_START,
}: {
  visits: Visit[];
  month: Date;
  selected: Date;
  onMonthChange: (date: Date) => void;
  onSelectDay: (date: Date) => void;
  weekStart?: WeekStartDay;
}) {
  const text = useVisitsCopy();
  const locale = useLocaleStore((state) => state.locale);
  const headers = weekdayHeaders(locale, weekStart);
  const cells = monthGrid(month.getFullYear(), month.getMonth(), weekStart);
  const byDate = groupVisitsByDate(visits);
  const selectedKey = toDateKey(selected);
  const dayVisits = byDate.get(selectedKey) ?? [];
  const today = new Date();

  const shiftMonth = (delta: number) => {
    onMonthChange(new Date(month.getFullYear(), month.getMonth() + delta, 1));
  };

  return (
    <View style={{ gap: 16 }}>
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: radius.card,
          padding: 16,
          gap: 14,
          ...shadow.card,
        }}
      >
        <View className="flex-row items-center justify-between">
          <Text style={{ fontSize: 22, lineHeight: 28 }} variant="display">
            {monthTitle(month, locale)}
          </Text>
          <View className="flex-row" style={{ gap: 8 }}>
            <RoundNav accessibilityLabel={text.prevMonth} onPress={() => shiftMonth(-1)}>
              <View style={mirrorStyle()}>
                <ChevronLeft color={colors.ink} size={16} strokeWidth={1.75} />
              </View>
            </RoundNav>
            <RoundNav accessibilityLabel={text.nextMonth} onPress={() => shiftMonth(1)}>
              <View style={mirrorStyle()}>
                <ChevronRight color={colors.ink} size={16} strokeWidth={1.75} />
              </View>
            </RoundNav>
          </View>
        </View>

        <View className="flex-row" style={{ justifyContent: 'space-between', paddingHorizontal: 2 }}>
          {headers.map((label, index) => (
            <View key={`${label}-${index}`} style={{ width: CELL, alignItems: 'center' }}>
              <Text tone="faint" variant="labelSm">
                {label}
              </Text>
            </View>
          ))}
        </View>

        <View style={{ gap: 6 }}>
          {chunk(cells, 7).map((row, rowIndex) => (
            <View key={rowIndex} className="flex-row" style={{ justifyContent: 'space-between' }}>
              {row.map((day, colIndex) => {
                if (!day) {
                  return <View key={`empty-${rowIndex}-${colIndex}`} style={{ width: CELL, height: CELL }} />;
                }
                const key = toDateKey(day);
                const dayList = byDate.get(key) ?? [];
                const selectedDay = isSameDay(day, selected);
                const todayDay = isSameDay(day, today);
                const past = isPastDay(day, today);
                const dots = dotsForDay(dayList);

                return (
                  <PressableScale
                    key={key}
                    accessibilityLabel={key}
                    onPress={() => onSelectDay(day)}
                    style={{
                      width: CELL,
                      height: CELL,
                      borderRadius: 12,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: selectedDay ? colors.deep : 'transparent',
                      borderWidth: todayDay && !selectedDay ? 1.5 : 0,
                      borderColor: colors.primary,
                    }}
                  >
                    <Text
                      tone={selectedDay ? 'white' : past ? 'faint' : 'ink'}
                      variant="label"
                      style={{ lineHeight: 16 }}
                    >
                      {day.getDate()}
                    </Text>
                    {dots.length > 0 ? (
                      <View
                        className="flex-row"
                        style={{
                          position: 'absolute',
                          bottom: 4,
                          gap: 2,
                          alignItems: 'center',
                        }}
                      >
                        {dots.map((kind, index) => (
                          <View
                            key={`${key}-dot-${index}`}
                            style={{
                              width: 4,
                              height: 4,
                              borderRadius: 2,
                              backgroundColor: selectedDay ? colors.white : dotColor[kind],
                              opacity: selectedDay ? 0.9 : 1,
                            }}
                          />
                        ))}
                      </View>
                    ) : null}
                  </PressableScale>
                );
              })}
            </View>
          ))}
        </View>

        <View className="flex-row flex-wrap" style={{ gap: 12, paddingTop: 2 }}>
          <LegendDot color={colors.primary} label={text.legendUpcoming} />
          <LegendDot color={colors.faint} label={text.legendPast} />
          <LegendDot color={colors.gold} label={text.legendOffer} />
        </View>
      </View>

      <View className="flex-row items-center justify-between" style={{ gap: 12 }}>
        <Text variant="title">{selectedDayTitle(selected, locale)}</Text>
        <Pill label={text.visitsCount(dayVisits.length)} tone="mist" />
      </View>

      <View style={{ gap: 10 }}>
        {dayVisits.length === 0 ? (
          <Text tone="muted" variant="body">
            {text.emptyDay}
          </Text>
        ) : (
          dayVisits.map((visit) => <VisitRow key={visit.id} visit={visit} />)
        )}
      </View>
    </View>
  );
}

function RoundNav({
  children,
  onPress,
  accessibilityLabel,
}: {
  children: ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  return (
    <PressableScale
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={{
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: colors.surface2,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </PressableScale>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View className="flex-row items-center" style={{ gap: 6 }}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
      <Text tone="muted" variant="labelSm">
        {label}
      </Text>
    </View>
  );
}

function chunk<T>(items: T[], size: number) {
  const rows: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    rows.push(items.slice(index, index + size));
  }
  return rows;
}
