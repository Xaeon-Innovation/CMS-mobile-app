import { ArrowLeft, CloudSun, Info, Moon, Sun } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';

import { BottomSheet, Button, PressableScale, Text } from '@/components/ui';
import { BookingStickyCta } from '@/features/booking/BookingStickyCta';
import { useBookingCopy } from '@/features/booking/copy';
import {
  formatCtaDateTime,
  formatDayNumber,
  formatMonthLabel,
  formatWeekday,
  hospitalMonogram,
  rangeForMonth,
  rangeForStrip,
} from '@/features/booking/format';
import { pushBookingStep, replaceBookingStep } from '@/features/booking/navigate';
import { useAvailabilityQuery } from '@/features/booking/queries';
import type { AvailabilityDay, SlotPeriod } from '@/features/booking/types';
import { useBookingStore } from '@/stores/booking-store';
import { colors, layout, radius, shadow, spacing } from '@/theme/tokens';

const SLOT_COLS = 3;
const SLOT_GAP = 8;

export function BookingStepDatetime() {
  const text = useBookingCopy();
  const hospitalId = useBookingStore((s) => s.hospitalId);
  const specialtyId = useBookingStore((s) => s.specialtyId);
  const specialtyLabel = useBookingStore((s) => s.specialtyLabel);
  const hospitalName = useBookingStore((s) => s.hospitalName);
  const hospitalMonogramColor = useBookingStore((s) => s.hospitalMonogramColor);
  const memberFirstName = useBookingStore((s) => s.memberFirstName);
  const date = useBookingStore((s) => s.date);
  const slotId = useBookingStore((s) => s.slotId);
  const slotTime = useBookingStore((s) => s.slotTime);
  const setDate = useBookingStore((s) => s.setDate);
  const setSlot = useBookingStore((s) => s.setSlot);

  const { width: windowWidth } = useWindowDimensions();
  const slotWidth =
    (windowWidth - spacing.screen * 2 - SLOT_GAP * (SLOT_COLS - 1)) / SLOT_COLS;

  const stripRange = useMemo(() => rangeForStrip(), []);
  const [monthAnchor, setMonthAnchor] = useState(() => new Date());
  const monthRange = useMemo(() => rangeForMonth(monthAnchor), [monthAnchor]);
  const [monthOpen, setMonthOpen] = useState(false);

  const availability = useAvailabilityQuery(hospitalId, specialtyId, stripRange.from, stripRange.to);
  const monthAvailability = useAvailabilityQuery(
    hospitalId,
    specialtyId,
    monthRange.from,
    monthRange.to,
  );

  const days = availability.data?.days ?? [];
  const selectedDay = days.find((day) => day.date === date) ?? null;
  const monthLabel = formatMonthLabel(date ?? stripRange.from);

  const periods: { key: SlotPeriod; label: string; Icon: typeof Sun }[] = [
    { key: 'morning', label: text.morning, Icon: Sun },
    { key: 'afternoon', label: text.afternoon, Icon: CloudSun },
    { key: 'evening', label: text.evening, Icon: Moon },
  ];

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.screen,
          paddingBottom: 130,
          gap: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: radius.card,
            padding: 14,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            ...shadow.card,
          }}
        >
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: hospitalMonogramColor ?? colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text tone="white" variant="label">
              {hospitalMonogram(hospitalName ?? '')}
            </Text>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="title">
              {specialtyLabel} · {hospitalName}
            </Text>
            <Text tone="muted" variant="labelSm">
              {text.forPatient(memberFirstName ?? '')}
            </Text>
          </View>
          <PressableScale onPress={() => replaceBookingStep('who')}>
            <Text tone="primary" variant="label">
              {text.summaryEdit}
            </Text>
          </PressableScale>
        </View>

        <View style={{ gap: 12 }}>
          <View className="flex-row items-center justify-between">
            <Text variant="title">{monthLabel}</Text>
            <PressableScale onPress={() => setMonthOpen(true)}>
              <Text tone="primary" variant="label">
                {text.monthView}
              </Text>
            </PressableScale>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {days.map((day) => (
              <DayPill
                key={day.date}
                day={day}
                leftLabel={text.left(day.slotsLeft)}
                onPress={() => setDate(day.date)}
                selected={day.date === date}
              />
            ))}
          </ScrollView>
        </View>

        {selectedDay
          ? periods.map(({ key, label, Icon }) => {
              const slots = selectedDay.slots.filter((slot) => slot.period === key);
              if (slots.length === 0) return null;
              return (
                <View key={key} style={{ gap: 10 }}>
                  <View className="flex-row items-center" style={{ gap: 8 }}>
                    <Icon color={colors.muted} size={16} strokeWidth={1.75} />
                    <Text tone="muted" variant="label">
                      {label}
                    </Text>
                  </View>
                  <View className="flex-row flex-wrap" style={{ gap: SLOT_GAP }}>
                    {slots.map((slot) => {
                      const selected = slot.id === slotId;
                      return (
                        <PressableScale
                          key={slot.id}
                          containerStyle={{ width: slotWidth }}
                          disabled={slot.taken}
                          onPress={() => setSlot(slot.id, slot.time)}
                          style={{
                            width: '100%',
                            height: 42,
                            borderRadius: 12,
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: selected
                              ? colors.primary
                              : slot.taken
                                ? colors.surface2
                                : colors.surface,
                            borderWidth: 1,
                            borderColor: selected ? colors.primary : colors.line,
                          }}
                        >
                          <Text
                            style={slot.taken ? { textDecorationLine: 'line-through' } : undefined}
                            tone={selected ? 'white' : slot.taken ? 'faint' : 'ink'}
                            variant="label"
                          >
                            {slot.time}
                          </Text>
                        </PressableScale>
                      );
                    })}
                  </View>
                </View>
              );
            })
          : null}

        <View
          style={{
            flexDirection: 'row',
            gap: 10,
            backgroundColor: colors.primarySoft,
            borderRadius: 16,
            padding: 12,
            alignItems: 'flex-start',
          }}
        >
          <Info color={colors.primary} size={16} strokeWidth={1.75} style={{ marginTop: 2 }} />
          <Text style={{ flex: 1 }} tone="primary" variant="bodySm">
            {text.reminder}
          </Text>
        </View>
      </ScrollView>

      <BookingStickyCta>
        <View className="flex-row items-center" style={{ gap: 10 }}>
          <PressableScale
            accessibilityLabel={text.back}
            onPress={() => router.back()}
            style={{
              width: layout.buttonHeight,
              height: layout.buttonHeight,
              borderRadius: 16,
              backgroundColor: colors.primarySoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ArrowLeft color={colors.primary} size={20} strokeWidth={2} />
          </PressableScale>
          <View style={{ flex: 1 }}>
            <Button
              disabled={!date || !slotId || !slotTime}
              fill
              label={
                date && slotTime ? formatCtaDateTime(date, slotTime) : text.continue
              }
              onPress={() => pushBookingStep('confirm')}
            />
          </View>
        </View>
      </BookingStickyCta>

      <BottomSheet onClose={() => setMonthOpen(false)} title={text.monthView} visible={monthOpen}>
        <View style={{ gap: 12, paddingBottom: 8 }}>
          <View className="flex-row items-center justify-between">
            <PressableScale
              onPress={() =>
                setMonthAnchor((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))
              }
            >
              <Text tone="primary" variant="label">
                ←
              </Text>
            </PressableScale>
            <Text variant="title">{formatMonthLabel(monthRange.from)}</Text>
            <PressableScale
              onPress={() =>
                setMonthAnchor((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))
              }
            >
              <Text tone="primary" variant="label">
                →
              </Text>
            </PressableScale>
          </View>
          <View className="flex-row flex-wrap" style={{ gap: 8 }}>
            {(monthAvailability.data?.days ?? []).map((day) => (
              <DayPill
                key={day.date}
                day={day}
                leftLabel={text.left(day.slotsLeft)}
                onPress={() => {
                  setDate(day.date);
                  setMonthOpen(false);
                }}
                selected={day.date === date}
              />
            ))}
          </View>
        </View>
      </BottomSheet>
    </View>
  );
}

function DayPill({
  day,
  selected,
  onPress,
  leftLabel,
}: {
  day: AvailabilityDay;
  selected: boolean;
  onPress: () => void;
  leftLabel: string;
}) {
  return (
    <PressableScale
      disabled={day.fullyBooked}
      onPress={onPress}
      style={{
        width: 58,
        height: 74,
        borderRadius: 18,
        backgroundColor: selected ? colors.deep : colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        opacity: day.fullyBooked ? 0.4 : 1,
        borderWidth: 1,
        borderColor: selected ? colors.deep : colors.line,
      }}
    >
      <Text tone={selected ? 'white' : 'muted'} variant="labelSm">
        {formatWeekday(day.date)}
      </Text>
      <Text tone={selected ? 'white' : 'ink'} variant="numeralSm" style={{ fontSize: 22, lineHeight: 26 }}>
        {formatDayNumber(day.date)}
      </Text>
      <Text tone={selected ? 'white' : 'faint'} variant="labelSm" style={{ fontSize: 10 }}>
        {leftLabel}
      </Text>
    </PressableScale>
  );
}
