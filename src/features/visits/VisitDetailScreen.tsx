import { router, useLocalSearchParams } from 'expo-router';
import {
  CalendarPlus,
  ChevronLeft,
  MapPin,
  CalendarClock,
  X,
} from 'lucide-react-native';
import { useState } from 'react';
import { Linking, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTranslation } from 'react-i18next';

import { Avatar } from '@/components/ui/Avatar';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pill } from '@/components/ui/Pill';
import { PressableScale } from '@/components/ui/PressableScale';
import { SkeletonHero } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { openBooking } from '@/features/booking/navigate';
import { relationLabel, statusLabel, useVisitsCopy } from '@/features/visits/copy';
import {
  googleCalendarUrl,
  mapsUrl,
  selectedDayTitle,
  statusTone,
  visitTimeParts,
} from '@/features/visits/format';
import { useCancelVisitMutation, useVisitQuery } from '@/features/visits/queries';
import { mirrorStyle } from '@/lib/direction';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, layout, radius, shadow, spacing } from '@/theme/tokens';

export function VisitDetailScreen() {
  const text = useVisitsCopy();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const locale = useLocaleStore((state) => state.locale);
  const { id } = useLocalSearchParams<{ id: string }>();
  const visitId = Array.isArray(id) ? id[0] : id ?? '';
  const query = useVisitQuery(visitId);
  const cancel = useCancelVisitMutation();
  const [cancelOpen, setCancelOpen] = useState(false);
  const visit = query.data;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/visits');
  };

  if (query.isPending) {
    return (
      <View
        className="flex-1 bg-cream"
        style={{ paddingTop: insets.top + spacing[3], paddingHorizontal: spacing.screen }}
      >
        <SkeletonHero />
      </View>
    );
  }

  if (query.isError) {
    return (
      <View
        className="flex-1 bg-cream justify-center"
        style={{ paddingHorizontal: spacing.screen }}
      >
        <ErrorState
          body={t('visits.errorBody')}
          onRetry={() => void query.refetch()}
          title={t('visits.errorTitle')}
        />
      </View>
    );
  }

  if (!visit) {
    return (
      <View
        className="flex-1 bg-cream justify-center"
        style={{ paddingTop: insets.top + spacing[3], paddingHorizontal: spacing.screen }}
      >
        <PressableScale accessibilityLabel={text.back} onPress={goBack} style={iconStyle}>
          <View style={mirrorStyle()}>
            <ChevronLeft color={colors.ink} size={18} strokeWidth={1.75} />
          </View>
        </PressableScale>
        <EmptyState
          actionLabel={text.bookNew}
          body={t('visits.notFoundBody')}
          icon={CalendarClock}
          onAction={() => openBooking()}
          title={t('visits.notFoundTitle')}
        />
      </View>
    );
  }

  const time = visitTimeParts(visit.dateTime, locale);
  const when = `${selectedDayTitle(new Date(visit.dateTime), locale)} · ${time.hourLabel} ${time.meridiem}`;
  const canAct = visit.status === 'upcoming';

  return (
    <View className="flex-1 bg-cream">
      <View
        style={{
          paddingTop: insets.top + spacing[3],
          paddingHorizontal: spacing.screen,
          paddingBottom: 8,
        }}
      >
        <View className="flex-row items-center" style={{ minHeight: layout.iconButton }}>
          <PressableScale accessibilityLabel={text.back} onPress={goBack} style={iconStyle}>
            <View style={mirrorStyle()}>
              <ChevronLeft color={colors.ink} size={18} strokeWidth={1.75} />
            </View>
          </PressableScale>
          <Text style={{ flex: 1, textAlign: 'center' }} variant="title">
            {text.ticket}
          </Text>
          <View style={{ width: layout.iconButton }} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.screen,
          paddingBottom: insets.bottom + 28,
          gap: 16,
        }}
      >
        <View
          style={{
            backgroundColor: colors.deep,
            borderRadius: radius.hero,
            overflow: 'hidden',
            ...shadow.card,
          }}
        >
          <View style={{ padding: 20, gap: 16 }}>
            <View className="flex-row items-start justify-between" style={{ gap: 12 }}>
              <View style={{ flex: 1, gap: 8 }}>
                <Pill label={statusLabel(visit.status, visit.pointsEarned, text)} tone="glass" />
                <Text tone="white" variant="display" style={{ fontSize: 26, lineHeight: 32 }}>
                  {visit.specialty}
                </Text>
                <Text style={{ opacity: 0.85 }} tone="white" variant="body">
                  {when}
                </Text>
              </View>
              <View
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 18,
                  backgroundColor: colors.glass,
                  borderWidth: 1,
                  borderColor: colors.glassLine,
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                }}
              >
                <Text tone="white" variant="numeralSm" style={{ fontSize: 22, lineHeight: 24 }}>
                  {time.hourLabel}
                </Text>
                <Text tone="white" variant="labelSm">
                  {time.meridiem}
                </Text>
              </View>
            </View>

            <TicketDivider />

            <MetaRow label={text.hospital} value={visit.hospital.name} />
            <MetaRow label={text.doctor} value={visit.doctor} />
            <View className="flex-row items-center justify-between">
              <Text style={{ opacity: 0.7 }} tone="white" variant="labelSm">
                {text.patient}
              </Text>
              <View className="flex-row items-center" style={{ gap: 8 }}>
                <Avatar name={visit.patient.name} size={22} />
                <Text tone="white" variant="label">
                  {visit.patient.name} · {relationLabel(visit.patient.relation, text)}
                </Text>
              </View>
            </View>
            {visit.offerId ? (
              <Pill label={text.offerApplied} tone="gold" />
            ) : null}
          </View>

          <View
            style={{
              marginHorizontal: 20,
              marginBottom: 20,
              borderRadius: 18,
              backgroundColor: colors.surface,
              paddingVertical: 16,
              paddingHorizontal: 18,
              alignItems: 'center',
              gap: 8,
            }}
          >
            <QrStub code={visit.ticketCode ?? visit.id.slice(-6).toUpperCase()} />
            <Text tone="muted" variant="labelSm">
              {text.code}
            </Text>
            <Text variant="title">{visit.ticketCode ?? visit.id.slice(-6).toUpperCase()}</Text>
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Button
            fill
            icon={MapPin}
            label={text.directions}
            onPress={() => void Linking.openURL(mapsUrl(visit.hospital))}
            variant="soft"
          />
          <Button
            fill
            icon={CalendarPlus}
            label={text.addToCalendar}
            onPress={() => void Linking.openURL(googleCalendarUrl(visit))}
            variant="soft"
          />
          {canAct ? (
            <>
              <Button
                fill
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
              />
              <Button
                fill
                icon={X}
                label={text.cancel}
                onPress={() => setCancelOpen(true)}
                variant="ghost"
              />
            </>
          ) : (
            <Pill label={statusLabel(visit.status, visit.pointsEarned, text)} tone={statusTone(visit.status)} />
          )}
        </View>
      </ScrollView>

      <BottomSheet onClose={() => setCancelOpen(false)} title={text.confirmCancelTitle} visible={cancelOpen}>
        <View style={{ gap: 14 }}>
          <Text tone="muted" variant="body">
            {text.confirmCancelBody}
          </Text>
          <Button
            label={text.confirmCancel}
            onPress={() => {
              cancel.mutate(visit.id, {
                onSuccess: () => setCancelOpen(false),
              });
            }}
          />
          <Button label={text.keepVisit} onPress={() => setCancelOpen(false)} variant="soft" />
        </View>
      </BottomSheet>
    </View>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-start justify-between" style={{ gap: 12 }}>
      <Text style={{ opacity: 0.7 }} tone="white" variant="labelSm">
        {label}
      </Text>
      <Text style={{ flex: 1, textAlign: 'right' }} tone="white" variant="label">
        {value}
      </Text>
    </View>
  );
}

function TicketDivider() {
  return (
    <View className="flex-row items-center" style={{ marginVertical: 2 }}>
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          backgroundColor: colors.cream,
          marginStart: -29,
        }}
      />
      <View
        style={{
          flex: 1,
          borderTopWidth: 1,
          borderStyle: 'dashed',
          borderColor: 'rgba(255,255,255,0.35)',
        }}
      />
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          backgroundColor: colors.cream,
          marginEnd: -29,
        }}
      />
    </View>
  );
}

function QrStub({ code }: { code: string }) {
  const cells = code.split('').flatMap((char, index) => {
    const n = char.charCodeAt(0) + index * 3;
    return [n % 2 === 0, n % 3 === 0, n % 5 === 0];
  });
  const size = 7;
  const grid = Array.from({ length: size * size }, (_, index) => cells[index % cells.length]);

  return (
    <View
      style={{
        width: size * 10,
        height: size * 10,
        flexDirection: 'row',
        flexWrap: 'wrap',
        backgroundColor: colors.surface2,
        padding: 4,
        borderRadius: 8,
      }}
    >
      {grid.map((on, index) => (
        <View
          key={index}
          style={{
            width: 8,
            height: 8,
            margin: 1,
            backgroundColor: on ? colors.deep : 'transparent',
            borderRadius: 1,
          }}
        />
      ))}
    </View>
  );
}

const iconStyle = {
  width: layout.iconButton,
  height: layout.iconButton,
  borderRadius: layout.iconButton / 2,
  backgroundColor: colors.surface,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  ...shadow.icon,
};
