import { router } from 'expo-router';
import {
  Bell,
  Bus,
  CalendarDays,
  ChevronLeft,
  Droplets,
  Footprints,
  Gift,
  HeartPulse,
  Moon,
  Pill,
  ShieldAlert,
  Sparkles,
  Tag,
  Trophy,
  Users,
  Wand2,
} from 'lucide-react-native';
import { useState } from 'react';
import { Linking, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/ui/Avatar';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { Toggle } from '@/components/ui/Toggle';
import { useNotificationsCopy } from '@/features/notifications/copy';
import { resyncLocalSchedules } from '@/features/notifications/delivery/local';
import { requestNotificationPermission } from '@/features/notifications/delivery/permissions';
import { syncPushToken } from '@/features/notifications/delivery/push';
import {
  ChipMulti,
  Segmented,
  SettingsGroup,
  SettingsRow,
  TimeStepper,
} from '@/features/notifications/SettingsHelpers';
import {
  useMemberPreferencesQuery,
  useNotificationMembersQuery,
  useNotificationSettingsQuery,
  usePatchMemberPrefsMutation,
  usePatchSettingsMutation,
  useTestNotificationMutation,
} from '@/features/notifications/queries';
import { useNotificationsStore } from '@/features/notifications/store';
import type {
  AccountNotificationSettings,
  OfferFrequency,
  OfferInterest,
  ReminderOffset,
  WaterSound,
} from '@/features/notifications/types';
import { mirrorStyle } from '@/lib/direction';
import { useLocaleStore } from '@/stores/locale-store';
import { useToastStore } from '@/stores/toast-store';
import { colors, shadow, spacing } from '@/theme/tokens';

const WATER_INTERVALS = [1, 1.5, 2, 3];
const INTERESTS: OfferInterest[] = [
  'dental',
  'eye',
  'checkups',
  'pediatrics',
  'maternity',
  'physio',
  'dermatology',
];
const OFFSETS: ReminderOffset[] = ['24h', '2h', '1h', '30m'];

export function NotificationSettingsScreen() {
  const text = useNotificationsCopy();
  const locale = useLocaleStore((s) => s.locale);
  const insets = useSafeAreaInsets();
  const showToast = useToastStore((s) => s.show);
  const permissionStatus = useNotificationsStore((s) => s.permissionStatus);
  const setPermissionStatus = useNotificationsStore((s) => s.setPermissionStatus);
  const openPriming = useNotificationsStore((s) => s.openPriming);

  const settingsQuery = useNotificationSettingsQuery();
  const membersQuery = useNotificationMembersQuery();
  const prefsQuery = useMemberPreferencesQuery();
  const patch = usePatchSettingsMutation();
  const patchMember = usePatchMemberPrefsMutation();
  const testMut = useTestNotificationMutation();
  const [scopedMemberId, setScopedMemberId] = useState<string | null>(null);

  const settings = settingsQuery.data;
  const systemOn = permissionStatus === 'granted' || permissionStatus === 'provisional';

  function save(partial: Partial<AccountNotificationSettings>) {
    patch.mutate(partial, {
      onError: () =>
        showToast(text.saveFailed, {
          label: text.retry,
          onPress: () => save(partial),
        }),
      onSuccess: (next) => {
        if ('waterEnabled' in partial || 'waterIntervalHours' in partial || 'waterWakeTime' in partial) {
          void resyncLocalSchedules({ settings: next, locale });
        }
        if (partial.waterEnabled === true && !systemOn) {
          openPriming('water');
        }
      },
    });
  }

  async function enableSystem() {
    if (permissionStatus === 'denied') {
      await Linking.openSettings();
      return;
    }
    const status = await requestNotificationPermission();
    setPermissionStatus(status);
    if (status === 'granted' || status === 'provisional') {
      await syncPushToken({ locale });
      save({ channels: { ...(settings?.channels ?? { push: true, sms: false, email: true, whatsapp: false }), push: true } });
    }
  }

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/notifications');
  }

  const scopedMember = (membersQuery.data ?? []).find((m) => m.id === scopedMemberId);
  const scopedPref = (prefsQuery.data ?? []).find((p) => p.memberId === scopedMemberId);

  return (
    <View className="flex-1 bg-cream" style={{ paddingTop: insets.top + spacing[2] }}>
      <View
        className="flex-row items-center"
        style={{ paddingHorizontal: spacing.screen, marginBottom: 14, gap: 8 }}
      >
        <IconButton
          accessibilityLabel={text.title}
          icon={ChevronLeft}
          onPress={goBack}
          style={mirrorStyle()}
        />
        <Text style={{ flex: 1, textAlign: 'center' }} variant="title">
          {text.settingsTitle}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.screen,
          paddingBottom: insets.bottom + 32,
          gap: 18,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 22,
            padding: 16,
            gap: 10,
            ...shadow.card,
          }}
        >
          <View className="flex-row items-center" style={{ gap: 12 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 14,
                backgroundColor: colors.primarySoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Bell color={colors.primary} size={18} strokeWidth={1.75} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="bodySm">{text.allowNotifications}</Text>
              <Text tone="muted" variant="labelSm">
                {systemOn
                  ? text.permissionOn
                  : permissionStatus === 'denied'
                    ? text.permissionOff
                    : text.permissionUndetermined}
              </Text>
            </View>
            {systemOn ? (
              <Toggle
                accessibilityLabel={text.allowNotifications}
                onValueChange={(on) => {
                  if (!on) void Linking.openSettings();
                }}
                value
              />
            ) : (
              <Button label={text.turnOn} onPress={() => void enableSystem()} size="sm" />
            )}
          </View>
        </View>

        {settings ? (
          <>
            <SettingsGroup title={text.groups.appointments}>
              <SettingsRow
                first
                body={text.rows.appointmentRemindersBody}
                expanded={
                  settings.appointmentReminders ? (
                    <View style={{ gap: 8 }}>
                      <Text tone="muted" variant="labelSm">
                        {text.remindMe}
                      </Text>
                      <ChipMulti
                        onChange={(next) => save({ reminderOffsets: next as ReminderOffset[] })}
                        options={OFFSETS.map((o) => ({ value: o, label: text.offsets[o] }))}
                        values={settings.reminderOffsets}
                      />
                    </View>
                  ) : null
                }
                icon={CalendarDays}
                onValueChange={(appointmentReminders) => save({ appointmentReminders })}
                title={text.rows.appointmentReminders}
                value={settings.appointmentReminders}
              />
              <SettingsRow
                body={text.rows.checkinTipsBody}
                icon={CalendarDays}
                onValueChange={(checkinTips) => save({ checkinTips })}
                title={text.rows.checkinTips}
                value={settings.checkinTips}
              />
              <SettingsRow
                body={text.rows.followUpBody}
                icon={CalendarDays}
                onValueChange={(followUpReminders) => save({ followUpReminders })}
                title={text.rows.followUp}
                value={settings.followUpReminders}
              />
              <SettingsRow
                body={text.rows.visitFeedbackBody}
                icon={Sparkles}
                onValueChange={(visitFeedback) => save({ visitFeedback })}
                title={text.rows.visitFeedback}
                value={settings.visitFeedback}
              />
            </SettingsGroup>

            <SettingsGroup title={text.groups.health}>
              <SettingsRow
                first
                body={text.rows.drinkWaterBody}
                expanded={
                  settings.waterEnabled ? (
                    <View style={{ gap: 12 }}>
                      <Text tone="muted" variant="labelSm">
                        {text.waterInterval}
                      </Text>
                      <Segmented
                        onChange={(v) => save({ waterIntervalHours: Number(v) })}
                        options={WATER_INTERVALS.map((h) => ({
                          value: String(h),
                          label: `${h}${text.hours}`,
                        }))}
                        value={String(settings.waterIntervalHours)}
                      />
                      <Text tone="muted" variant="labelSm">
                        {text.activeHours}
                      </Text>
                      <View className="flex-row" style={{ gap: 16 }}>
                        <TimeStepper
                          label={text.from}
                          onChange={(waterWakeTime) => save({ waterWakeTime })}
                          value={settings.waterWakeTime}
                        />
                        <TimeStepper
                          label={text.to}
                          onChange={(waterSleepTime) => save({ waterSleepTime })}
                          value={settings.waterSleepTime}
                        />
                      </View>
                      <View className="flex-row items-center justify-between">
                        <Text variant="label">{text.skipIfGoal}</Text>
                        <Toggle
                          accessibilityLabel={text.skipIfGoal}
                          onValueChange={(waterSkipIfGoal) => save({ waterSkipIfGoal })}
                          value={settings.waterSkipIfGoal}
                        />
                      </View>
                      <Text tone="muted" variant="labelSm">
                        {text.sound}
                      </Text>
                      <Segmented
                        onChange={(v) => save({ waterSound: v as WaterSound })}
                        options={(
                          ['soft_drop', 'default', 'silent'] as WaterSound[]
                        ).map((s) => ({ value: s, label: text.sounds[s] }))}
                        value={settings.waterSound}
                      />
                    </View>
                  ) : null
                }
                icon={Droplets}
                onValueChange={(waterEnabled) => save({ waterEnabled })}
                title={text.rows.drinkWater}
                value={settings.waterEnabled}
              />
              <SettingsRow
                body={text.rows.walkingNudgesBody}
                expanded={
                  settings.stepsNudgeEnabled ? (
                    <TimeStepper
                      label={text.from}
                      onChange={(stepsNudgeTime) => save({ stepsNudgeTime })}
                      value={settings.stepsNudgeTime}
                    />
                  ) : null
                }
                icon={Footprints}
                onValueChange={(stepsNudgeEnabled) => save({ stepsNudgeEnabled })}
                title={text.rows.walkingNudges}
                value={settings.stepsNudgeEnabled}
              />
              <SettingsRow
                body={text.rows.medicationBody}
                expanded={
                  settings.medicationEnabled ? (
                    <PressableScale onPress={() => router.push('/trackers')}>
                      <Text tone="primary" variant="label">
                        {text.manageMedicines}
                      </Text>
                    </PressableScale>
                  ) : null
                }
                icon={Pill}
                onValueChange={(medicationEnabled) => save({ medicationEnabled })}
                title={text.rows.medication}
                value={settings.medicationEnabled}
              />
              <SettingsRow
                body={text.rows.trackerCheckinBody}
                icon={HeartPulse}
                onValueChange={(trackerCheckinEnabled) => save({ trackerCheckinEnabled })}
                title={text.rows.trackerCheckin}
                value={settings.trackerCheckinEnabled}
              />
              <SettingsRow
                body={text.rows.weeklySummaryBody}
                icon={HeartPulse}
                onValueChange={(weeklySummaryEnabled) => save({ weeklySummaryEnabled })}
                title={text.rows.weeklySummary}
                value={settings.weeklySummaryEnabled}
              />
            </SettingsGroup>

            <SettingsGroup title={text.groups.offers}>
              <SettingsRow
                first
                body={text.rows.offersForYouBody}
                expanded={
                  settings.offersEnabled ? (
                    <View style={{ gap: 12 }}>
                      <Text tone="muted" variant="labelSm">
                        {text.interests}
                      </Text>
                      <ChipMulti
                        onChange={(next) => save({ interests: next as OfferInterest[] })}
                        options={INTERESTS.map((i) => ({
                          value: i,
                          label: text.interestLabels[i],
                        }))}
                        values={settings.interests}
                      />
                      <View className="flex-row items-center justify-between">
                        <Text variant="label">{text.nearbyOnly}</Text>
                        <Toggle
                          accessibilityLabel={text.nearbyOnly}
                          onValueChange={(nearbyOnly) => save({ nearbyOnly })}
                          value={settings.nearbyOnly}
                        />
                      </View>
                      <Text tone="muted" variant="labelSm">
                        {text.frequency}
                      </Text>
                      <Segmented
                        onChange={(v) => save({ offerFrequency: v as OfferFrequency })}
                        options={(
                          ['weekly_digest', 'up_to_2', 'big_only'] as OfferFrequency[]
                        ).map((f) => ({ value: f, label: text.frequencies[f] }))}
                        value={settings.offerFrequency}
                      />
                    </View>
                  ) : null
                }
                icon={Tag}
                onValueChange={(offersEnabled) =>
                  save({ offersEnabled, marketingConsent: offersEnabled })
                }
                title={text.rows.offersForYou}
                value={settings.offersEnabled}
              />
              <SettingsRow
                body={text.rows.offerExpiringBody}
                icon={Gift}
                onValueChange={(offerExpiringEnabled) => save({ offerExpiringEnabled })}
                title={text.rows.offerExpiring}
                value={settings.offerExpiringEnabled}
              />
            </SettingsGroup>

            <SettingsGroup title={text.groups.rewards}>
              <SettingsRow
                first
                body={text.rows.pointsEarnedBody}
                icon={Sparkles}
                onValueChange={(pointsEarned) => save({ pointsEarned })}
                title={text.rows.pointsEarned}
                value={settings.pointsEarned}
              />
              <SettingsRow
                body={text.rows.tierUpdatesBody}
                icon={Trophy}
                onValueChange={(tierUpdates) => save({ tierUpdates })}
                title={text.rows.tierUpdates}
                value={settings.tierUpdates}
              />
              <SettingsRow
                body={text.rows.pointsExpiringBody}
                icon={Sparkles}
                onValueChange={(pointsExpiring) => save({ pointsExpiring })}
                title={text.rows.pointsExpiring}
                value={settings.pointsExpiring}
              />
            </SettingsGroup>

            <SettingsGroup title={text.groups.ai}>
              <SettingsRow
                first
                body={text.rows.aiFollowUpBody}
                icon={Wand2}
                onValueChange={(aiFollowUp) => save({ aiFollowUp })}
                title={text.rows.aiFollowUp}
                value={settings.aiFollowUp}
              />
            </SettingsGroup>

            <SettingsGroup title={text.groups.service}>
              <SettingsRow
                first
                body={text.rows.transportBody}
                icon={Bus}
                onValueChange={(transportUpdates) => save({ transportUpdates })}
                title={text.rows.transport}
                value={settings.transportUpdates}
              />
              <SettingsRow
                body={text.rows.announcementsBody}
                icon={Bell}
                onValueChange={(announcements) => save({ announcements })}
                title={text.rows.announcements}
                value={settings.announcements}
              />
            </SettingsGroup>

            <SettingsGroup title={text.groups.account}>
              <SettingsRow
                first
                body={text.rows.familyChangesBody}
                icon={Users}
                onValueChange={(familyChanges) => save({ familyChanges })}
                title={text.rows.familyChanges}
                value={settings.familyChanges}
              />
              <SettingsRow
                body={text.rows.invitesBody}
                icon={Users}
                onValueChange={(invites) => save({ invites })}
                title={text.rows.invites}
                value={settings.invites}
              />
              <SettingsRow
                body={text.rows.securityBody}
                icon={ShieldAlert}
                locked
                title={text.rows.security}
              />
            </SettingsGroup>

            <SettingsGroup title={text.familySection}>
              {(membersQuery.data ?? [])
                .filter((m) => !m.isSelf)
                .map((member, index) => (
                  <PressableScale
                    key={member.id}
                    onPress={() => setScopedMemberId(member.id)}
                    style={{
                      minHeight: 56,
                      paddingHorizontal: spacing[4],
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      borderTopWidth: index === 0 ? 0 : 1,
                      borderTopColor: colors.line,
                    }}
                  >
                    <Avatar name={member.name} photoUrl={member.photoUrl} size={40} />
                    <Text style={{ flex: 1 }} variant="bodySm">
                      {member.firstName}
                    </Text>
                  </PressableScale>
                ))}
            </SettingsGroup>

            <SettingsGroup title={text.quietHours}>
              <SettingsRow
                first
                body={text.quietHoursBody}
                expanded={
                  settings.quietHoursEnabled ? (
                    <View className="flex-row" style={{ gap: 16 }}>
                      <TimeStepper
                        label={text.from}
                        onChange={(quietStart) => save({ quietStart })}
                        value={settings.quietStart}
                      />
                      <TimeStepper
                        label={text.to}
                        onChange={(quietEnd) => save({ quietEnd })}
                        value={settings.quietEnd}
                      />
                    </View>
                  ) : null
                }
                icon={Moon}
                onValueChange={(quietHoursEnabled) => save({ quietHoursEnabled })}
                title={text.quietHours}
                value={settings.quietHoursEnabled}
              />
            </SettingsGroup>

            <SettingsGroup title={text.channels}>
              <SettingsRow
                first
                body={text.push}
                icon={Bell}
                onValueChange={(push) =>
                  save({ channels: { ...settings.channels, push } })
                }
                title={text.push}
                value={settings.channels.push}
              />
              <SettingsRow
                body={text.smsHint}
                icon={Bell}
                onValueChange={(sms) => save({ channels: { ...settings.channels, sms } })}
                title={text.sms}
                value={settings.channels.sms}
              />
              <SettingsRow
                body={text.emailHint}
                icon={Bell}
                onValueChange={(email) =>
                  save({ channels: { ...settings.channels, email } })
                }
                title={text.email}
                value={settings.channels.email}
              />
            </SettingsGroup>

            <Text tone="muted" variant="labelSm" style={{ textAlign: 'center' }}>
              {text.languageFollows}
            </Text>

            <Button
              fill
              label={text.testButton}
              onPress={() => {
                testMut.mutate(undefined, {
                  onSuccess: () => showToast(text.testSent),
                });
              }}
              variant="soft"
            />
          </>
        ) : null}
      </ScrollView>

      <BottomSheet
        onClose={() => setScopedMemberId(null)}
        title={scopedMember?.firstName ?? text.familySection}
        visible={Boolean(scopedMemberId)}
      >
        {scopedMember && scopedPref ? (
          <View style={{ gap: 14 }}>
            <View className="flex-row items-center justify-between">
              <Text style={{ flex: 1 }} variant="bodySm">
                {text.mirrorReminders(scopedMember.firstName)}
              </Text>
              <Toggle
                accessibilityLabel={text.mirrorReminders(scopedMember.firstName)}
                onValueChange={(mirrorVisitsToOwner) =>
                  patchMember.mutate({
                    memberId: scopedMember.id,
                    patch: { mirrorVisitsToOwner },
                  })
                }
                value={scopedPref.mirrorVisitsToOwner}
              />
            </View>
            <Text tone="muted" variant="labelSm">
              {text.rows.drinkWater}
            </Text>
            <Toggle
              accessibilityLabel={text.rows.drinkWater}
              onValueChange={(on) => {
                // Member-scoped water opt-out stored in types options bag for future server sync.
                patchMember.mutate({
                  memberId: scopedMember.id,
                  patch: {
                    types: [
                      {
                        type: 'water_reminder',
                        enabled: on,
                        channels: ['local'],
                        options: {},
                      },
                    ],
                  },
                });
              }}
              value={
                scopedPref.types.find((t) => t.type === 'water_reminder')?.enabled ?? true
              }
            />
          </View>
        ) : null}
      </BottomSheet>
    </View>
  );
}
