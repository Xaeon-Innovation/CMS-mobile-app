import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { View } from 'react-native';

import { Avatar } from '@/components/ui/Avatar';
import { Pill } from '@/components/ui/Pill';
import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { relationLabel, statusLabel, useVisitsCopy } from '@/features/visits/copy';
import { isHistoryVisit, statusTone, visitTimeParts } from '@/features/visits/format';
import type { Visit } from '@/features/visits/types';
import { mirrorStyle } from '@/lib/direction';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, shadow } from '@/theme/tokens';

export function VisitRow({ visit }: { visit: Visit }) {
  const text = useVisitsCopy();
  const locale = useLocaleStore((state) => state.locale);
  const time = visitTimeParts(visit.dateTime, locale);
  const past = isHistoryVisit(visit);
  const relation = relationLabel(visit.patient.relation, text);

  return (
    <PressableScale
      accessibilityLabel={visit.specialty}
      onPress={() => router.push({ pathname: '/visit/[id]', params: { id: visit.id } })}
      style={{
        backgroundColor: past ? 'transparent' : colors.surface,
        borderRadius: 20,
        borderWidth: past ? 1 : 0,
        borderColor: colors.line,
        opacity: past ? 0.75 : 1,
        paddingVertical: 14,
        paddingHorizontal: 14,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        ...(past ? {} : shadow.card),
      }}
    >
      <View style={{ width: 52, alignItems: 'center', gap: 6 }}>
        <Text variant="title">{time.hourLabel}</Text>
        <View style={{ width: 28, height: 1, backgroundColor: colors.line }} />
        <Text tone="muted" variant="labelSm">
          {time.meridiem || '—'}
        </Text>
      </View>

      <View style={{ flex: 1, gap: 6 }}>
        <Text numberOfLines={1} variant="title">
          {visit.specialty}
        </Text>
        <Text numberOfLines={1} tone="muted" variant="label">
          {visit.hospital.name} · {visit.doctor}
        </Text>
        <View className="flex-row items-center" style={{ gap: 8 }}>
          <Avatar name={visit.patient.name} size={22} />
          <Text tone="muted" variant="labelSm">
            {visit.patient.name} · {relation}
          </Text>
        </View>
        {past ? (
          <Pill label={statusLabel(visit.status, visit.pointsEarned, text)} tone={statusTone(visit.status)} />
        ) : null}
      </View>

      <View style={mirrorStyle()}>
        <ChevronRight color={colors.faint} size={18} strokeWidth={1.75} />
      </View>
    </PressableScale>
  );
}
