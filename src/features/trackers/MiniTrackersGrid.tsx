import { View } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useTrackersCopy } from '@/features/trackers/copy';
import { formatBmi, formatSleepValue, formatStepsValue } from '@/features/trackers/format';
import { localeTag } from '@/features/home/format';
import type { BloodPressureData, HeartData, SleepData, WeightData } from '@/features/trackers/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, shadow } from '@/theme/tokens';

export function MiniTrackersGrid({
  sleep,
  heart,
  bloodPressure,
  weight,
  onEditBloodPressure,
  onEditWeight,
}: {
  sleep: SleepData;
  heart: HeartData;
  bloodPressure: BloodPressureData;
  weight: WeightData;
  onEditBloodPressure: () => void;
  onEditWeight: () => void;
}) {
  const text = useTrackersCopy();
  const locale = useLocaleStore((state) => state.locale);

  return (
    <View style={{ gap: 12 }}>
      <View className="flex-row" style={{ gap: 12 }}>
        <MiniCard accent={colors.sleep} label={text.sleep} value={formatSleepValue(sleep.minutes, locale)} />
        <MiniCard
          accent={colors.heart}
          label={text.heart}
          value={`${formatStepsValue(heart.bpm, locale)} ${text.bpm}`}
        />
      </View>
      <View className="flex-row" style={{ gap: 12 }}>
        <PressableScale containerStyle={{ flex: 1 }} onPress={onEditBloodPressure}>
          <MiniCard
            accent={colors.primary}
            label={text.bloodPressure}
            meta={text.enter}
            value={
              bloodPressure
                ? `${bloodPressure.systolic}/${bloodPressure.diastolic}`
                : '—'
            }
          />
        </PressableScale>
        <PressableScale containerStyle={{ flex: 1 }} onPress={onEditWeight}>
          <MiniCard
            accent={colors.gold}
            label={text.weight}
            meta={`${text.bmi} ${formatBmi(weight.bmi, locale)}`}
            value={
              weight.kg != null
                ? `${new Intl.NumberFormat(localeTag(locale), { maximumFractionDigits: 1 }).format(weight.kg)} ${text.kg}`
                : '—'
            }
          />
        </PressableScale>
      </View>
    </View>
  );
}

function MiniCard({
  label,
  value,
  meta,
  accent,
}: {
  label: string;
  value: string;
  meta?: string;
  accent: string;
}) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.surface,
        borderRadius: radius.card,
        padding: 14,
        gap: 8,
        minHeight: 118,
        ...shadow.card,
      }}
    >
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: accent }} />
      <Text tone="muted" variant="labelSm">
        {label}
      </Text>
      <Text variant="numeralSm">{value}</Text>
      {meta ? (
        <Text tone="muted" variant="labelSm">
          {meta}
        </Text>
      ) : null}
    </View>
  );
}
