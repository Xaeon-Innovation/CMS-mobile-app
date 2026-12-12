import { router } from 'expo-router';
import { CalendarClock, MapPin } from 'lucide-react-native';
import { Linking, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PressableScale } from '@/components/ui/PressableScale';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Text } from '@/components/ui/Text';
import { openBooking } from '@/features/booking/navigate';
import { useHomeCopy } from '@/features/home/copy';
import { mapsUrl, relationLabel, visitCountdown, visitDateParts } from '@/features/home/format';
import type { UpcomingVisit as Visit } from '@/features/home/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius } from '@/theme/tokens';

export function UpcomingVisit({ visit }: { visit: Visit | null }) {
  const text = useHomeCopy();

  return (
    <View style={{ gap: 12 }}>
      <SectionHeader actionLabel={text.allVisits} onSeeAll={() => router.push('/visits')} title={text.upcoming} />
      {visit ? <VisitCard visit={visit} /> : <EmptyVisit />}
    </View>
  );
}

function VisitCard({ visit }: { visit: Visit }) {
  const text = useHomeCopy();
  const locale = useLocaleStore((state) => state.locale);
  const date = visitDateParts(visit.startsAt, locale);
  const relation = relationLabel(visit.relation, text);

  return (
    <View
      style={{
        backgroundColor: colors.deep,
        borderRadius: radius.card,
        padding: 16,
        overflow: 'hidden',
        gap: 14,
      }}
    >
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -46,
          end: -28,
          width: 150,
          height: 150,
          borderRadius: 75,
          backgroundColor: 'rgba(255,255,255,0.08)',
        }}
      />
      <PressableScale
        accessibilityLabel={visit.specialty}
        onPress={() => router.push({ pathname: '/visit/[id]', params: { id: visit.id } })}
      >
      <View className="flex-row" style={{ gap: 12 }}>
        <View
          style={{
            width: 56,
            height: 62,
            borderRadius: 16,
            backgroundColor: 'rgba(255,255,255,0.16)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text tone="white" variant="labelSm" style={{ lineHeight: 14 }}>
            {date.weekday}
          </Text>
          <Text tone="white" variant="numeralSm" style={{ fontSize: 22, lineHeight: 24 }}>
            {date.day}
          </Text>
          <Text tone="white" variant="labelSm" style={{ lineHeight: 14 }}>
            {date.month}
          </Text>
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          <View
            style={{
              alignSelf: 'flex-start',
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: radius.pill,
              backgroundColor: colors.glass,
              borderWidth: 1,
              borderColor: colors.glassLine,
            }}
          >
            <Text tone="white" variant="labelSm">
              {visitCountdown(visit.startsAt, locale, text)}
            </Text>
          </View>
          <Text numberOfLines={2} tone="white" variant="title">
            {visit.specialty}
          </Text>
          <Text numberOfLines={2} style={{ opacity: 0.8 }} tone="white" variant="label">
            {text.forPatient(visit.hospital.name, visit.patientName, relation)}
          </Text>
        </View>
      </View>
      </PressableScale>
      <View style={{ borderTopWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.35)' }} />
      <View className="flex-row" style={{ gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Button
            icon={MapPin}
            label={text.directions}
            onPress={() => void Linking.openURL(mapsUrl(visit.hospital))}
            fill
            size="sm"
            variant="glass"
          />
        </View>
        <View style={{ flex: 1 }}>
          <Button
            icon={CalendarClock}
            label={text.reschedule}
            onPress={() =>
              openBooking({
                visitId: visit.id,
                hospitalId: visit.hospital.id,
                specialtyId: visit.specialtyId,
                step: 'datetime',
              })
            }
            fill
            size="sm"
            variant="white"
          />
        </View>
      </View>
    </View>
  );
}

function EmptyVisit() {
  const text = useHomeCopy();

  return (
    <Card>
      <View style={{ gap: 12, alignItems: 'flex-start' }}>
        <Text variant="title">{text.noVisits}</Text>
        <Button label={text.bookAVisit} onPress={() => openBooking()} size="sm" />
      </View>
    </Card>
  );
}
