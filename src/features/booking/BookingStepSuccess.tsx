import * as Calendar from 'expo-calendar';
import * as Haptics from 'expo-haptics';
import { Check, Coins } from 'lucide-react-native';
import { useEffect } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import QRCode from 'react-native-qrcode-svg';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTranslation } from 'react-i18next';

import { Button, Text } from '@/components/ui';
import { useBookingCopy } from '@/features/booking/copy';
import { getBookingMembers } from '@/features/booking/fixtures';
import {
  formatTicketDate,
  formatTicketTime,
  pointsAfterCheckIn,
  pointsToGold,
} from '@/features/booking/format';
import { specialtyIcons } from '@/features/booking/specialty-icons';
import type { SpecialtyIconKey } from '@/features/booking/types';
import { useNotificationsStore } from '@/features/notifications/store';
import { useBookingStore } from '@/stores/booking-store';
import { useToastStore } from '@/stores/toast-store';
import { motion } from '@/theme/motion';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

export function BookingStepSuccess() {
  const text = useBookingCopy();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(reducedMotion ? 1 : 0.7);
  const showToast = useToastStore((s) => s.show);
  const openPriming = useNotificationsStore((s) => s.openPriming);
  const permissionStatus = useNotificationsStore((s) => s.permissionStatus);
  const permissionPrimed = useNotificationsStore((s) => s.permissionPrimed);

  const createdVisitId = useBookingStore((s) => s.createdVisitId);
  const ticketCode = useBookingStore((s) => s.ticketCode);
  const createdDateTime = useBookingStore((s) => s.createdDateTime);
  const specialtyId = useBookingStore((s) => s.specialtyId);
  const specialtyLabel = useBookingStore((s) => s.specialtyLabel);
  const hospitalName = useBookingStore((s) => s.hospitalName);
  const memberFirstName = useBookingStore((s) => s.memberFirstName);
  const memberId = useBookingStore((s) => s.memberId);
  const patientDetails = useBookingStore((s) => s.patientDetails);
  const sessionMembers = useBookingStore((s) => s.sessionMembers);
  const reset = useBookingStore((s) => s.reset);

  const pointsFrom =
    [...getBookingMembers(), ...sessionMembers].find((m) => m.id === memberId)?.points ?? 1240;
  const pointsTo = pointsAfterCheckIn(pointsFrom);
  const remaining = pointsToGold(pointsFrom);

  useEffect(() => {
    if (!reducedMotion) {
      scale.value = withSpring(1, motion.sheetSpring);
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [reducedMotion, scale]);

  useEffect(() => {
    if (permissionPrimed) return;
    if (permissionStatus === 'granted' || permissionStatus === 'provisional') return;
    const timer = setTimeout(() => openPriming('booking'), 900);
    return () => clearTimeout(timer);
  }, [openPriming, permissionPrimed, permissionStatus]);

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const Icon =
    specialtyIcons[(specialtyId as SpecialtyIconKey) ?? 'gp'] ?? specialtyIcons.gp;
  const code = ticketCode ?? 'MB-58210';
  const when = createdDateTime ?? new Date().toISOString();

  async function addToCalendar() {
    try {
      const permission =
        Platform.OS === 'ios'
          ? await Calendar.requestCalendarPermissionsAsync()
          : await Calendar.requestCalendarPermissionsAsync();
      if (permission.status !== 'granted') {
        showToast(t('booking.calendarPermission'));
        return;
      }
      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
      const calendarId =
        calendars.find((item) => item.allowsModifications)?.id ?? calendars[0]?.id;
      if (!calendarId) {
        showToast(t('booking.noCalendar'));
        return;
      }
      const start = new Date(when);
      const end = new Date(start.getTime() + 60 * 60 * 1000);
      await Calendar.createEventAsync(calendarId, {
        title: `${specialtyLabel ?? 'Visit'} · ${hospitalName ?? ''}`,
        startDate: start,
        endDate: end,
        location: hospitalName ?? undefined,
        notes: t('booking.bookingNotes', { code }),
      });
      showToast(t('booking.addedToCalendar'));
    } catch {
      showToast(t('booking.calendarFailed'));
    }
  }

  return (
    <View style={{ flex: 1, paddingBottom: insets.bottom + 12 }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.screen,
          paddingTop: 12,
          paddingBottom: 24,
          gap: 18,
          alignItems: 'center',
        }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[{ alignItems: 'center', justifyContent: 'center' }, badgeStyle]}>
          <View
            style={{
              width: 92,
              height: 92,
              borderRadius: 46,
              borderWidth: 2,
              borderColor: colors.primaryTint,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: 76,
                height: 76,
                borderRadius: 38,
                backgroundColor: colors.primarySoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Check color={colors.primary} size={34} strokeWidth={2.5} />
            </View>
          </View>
        </Animated.View>

        <View style={{ alignItems: 'center', gap: 6 }}>
          <Text variant="display">{text.youreAllSet}</Text>
          <Text tone="muted" variant="bodySm" style={{ textAlign: 'center' }}>
            {text.sentDetails}
          </Text>
        </View>

        <View
          style={{
            alignSelf: 'stretch',
            backgroundColor: colors.surface,
            borderRadius: radius.card,
            overflow: 'hidden',
            ...shadow.card,
          }}
        >
          <View
            style={{
              backgroundColor: colors.primary,
              paddingHorizontal: 16,
              paddingVertical: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Text tone="white" variant="label">
              {text.visitPass}
            </Text>
            <View
              style={{
                backgroundColor: colors.white,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: radius.pill,
              }}
            >
              <Text tone="primary" variant="labelSm">
                {text.confirmed}
              </Text>
            </View>
          </View>

          <View
            style={{
              paddingHorizontal: 16,
              paddingVertical: 18,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Text variant="numeralSm">{formatTicketDate(when)}</Text>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: colors.primarySoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon color={colors.primary} size={22} strokeWidth={1.75} />
            </View>
            <Text variant="numeralSm">{formatTicketTime(when)}</Text>
          </View>

          <View
            className="flex-row"
            style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 8 }}
          >
            <InfoCell label={text.specialtyLabel} value={specialtyLabel ?? '—'} />
            <InfoCell label={text.hospitalLabel} value={hospitalName ?? '—'} />
            <InfoCell
              label={text.patientLabel}
              value={memberFirstName || patientDetails.name.split(' ')[0] || '—'}
            />
          </View>

          <View style={{ height: 20, justifyContent: 'center' }}>
            <View
              style={{
                borderTopWidth: 1,
                borderStyle: 'dashed',
                borderColor: colors.line,
                marginHorizontal: 16,
              }}
            />
            <View
              style={{
                position: 'absolute',
                left: -10,
                width: 20,
                height: 20,
                borderRadius: 10,
                backgroundColor: colors.cream,
              }}
            />
            <View
              style={{
                position: 'absolute',
                right: -10,
                width: 20,
                height: 20,
                borderRadius: 10,
                backgroundColor: colors.cream,
              }}
            />
          </View>

          <View
            className="flex-row items-center"
            style={{ padding: 16, gap: 14 }}
          >
            <QRCode value={createdVisitId ?? code} size={64} backgroundColor={colors.surface} color={colors.ink} />
            <Text style={{ flex: 1 }} tone="muted" variant="labelSm">
              {text.bookingCode(code)}
            </Text>
          </View>
        </View>

        <View
          style={{
            alignSelf: 'stretch',
            backgroundColor: colors.goldSoft,
            borderRadius: radius.card,
            padding: 16,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: colors.white,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Coins color={colors.gold} size={20} strokeWidth={1.75} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text tone="gold" variant="title">
              {text.pointsOnCheckIn}
            </Text>
            <Text tone="muted" variant="labelSm">
              {text.pointsProgress(pointsFrom, pointsTo, remaining)}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={{ paddingHorizontal: spacing.screen, gap: 10 }}>
        <Button fill label={text.addToCalendar} onPress={() => void addToCalendar()} variant="ghost" />
        <Button
          fill
          label={text.done}
          onPress={() => {
            const id = createdVisitId;
            reset();
            if (router.canDismiss()) {
              router.dismiss();
            }
            if (id) {
              router.replace({ pathname: '/visit/[id]', params: { id } });
            } else {
              router.replace('/visits');
            }
          }}
        />
      </View>
    </View>
  );
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text tone="faint" variant="labelSm">
        {label}
      </Text>
      <Text numberOfLines={2} variant="labelSm">
        {value}
      </Text>
    </View>
  );
}
