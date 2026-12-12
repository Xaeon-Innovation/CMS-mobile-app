import { router } from 'expo-router';
import { ChevronDown, ChevronLeft, Plus } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTranslation } from 'react-i18next';

import { ErrorState } from '@/components/ui/ErrorState';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { SkeletonBone } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { DayStrip } from '@/features/trackers/DayStrip';
import { HydrationCard } from '@/features/trackers/HydrationCard';
import { MiniTrackersGrid } from '@/features/trackers/MiniTrackersGrid';
import { SuggestedTrackers } from '@/features/trackers/SuggestedTrackers';
import {
  AddTrackerSheet,
  BloodPressureSheet,
  HealthPermissionSheet,
  HydrationSettingsSheet,
  MemberSwitcherSheet,
  WeightSheet,
} from '@/features/trackers/TrackersSheets';
import { WalkingCard } from '@/features/trackers/WalkingCard';
import { useTrackersCopy } from '@/features/trackers/copy';
import { parseDateKey, toDateKey, weekStartingSaturday } from '@/features/trackers/format';
import { scheduleMedicationReminders, scheduleWaterReminders } from '@/features/trackers/notifications';
import { useTrackerEntryMutation, useTrackersBootstrapQuery, useTrackersDayQuery } from '@/features/trackers/queries';
import type { SuggestedTrackerId } from '@/features/trackers/types';
import { mirrorStyle } from '@/lib/direction';
import { colors, layout, shadow, spacing } from '@/theme/tokens';

export function TrackersScreen() {
  const text = useTrackersCopy();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const bootstrap = useTrackersBootstrapQuery();
  const [memberId, setMemberId] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState(toDateKey(new Date()));
  const selectedMemberId = memberId ?? bootstrap.data?.selectedMemberId ?? 'member-layla';
  const selectedDay = parseDateKey(selectedKey);
  const weekDays = useMemo(() => weekStartingSaturday(selectedDay), [selectedDay]);

  const dayQuery = useTrackersDayQuery(selectedMemberId, selectedKey, Boolean(bootstrap.data));
  const mutation = useTrackerEntryMutation();
  const day = dayQuery.data ?? bootstrap.data?.day;
  const members = bootstrap.data?.members ?? [];
  const canSwitchMembers = members.some((member) => member.isOwner) && members.length > 1;

  const [waterSettingsOpen, setWaterSettingsOpen] = useState(false);
  const [healthOpen, setHealthOpen] = useState(false);
  const [bpOpen, setBpOpen] = useState(false);
  const [weightOpen, setWeightOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [memberOpen, setMemberOpen] = useState(false);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const post = (type: string, body: Record<string, unknown>) => {
    mutation.mutate({
      type,
      body: {
        memberId: selectedMemberId,
        date: selectedKey,
        ...body,
      },
    });
  };

  const refreshing = (dayQuery.isRefetching || bootstrap.isRefetching) && !dayQuery.isPending;

  return (
    <View className="flex-1 bg-cream">
      <View
        style={{
          paddingTop: insets.top + spacing[3],
          paddingHorizontal: spacing.screen,
          paddingBottom: 8,
          gap: 12,
        }}
      >
        <View className="flex-row items-center" style={{ minHeight: layout.iconButton }}>
          <PressableScale
            accessibilityLabel={text.back}
            hitSlop={2}
            onPress={goBack}
            style={iconButtonStyle}
          >
            <View style={mirrorStyle()}>
              <ChevronLeft color={colors.ink} size={18} strokeWidth={1.75} />
            </View>
          </PressableScale>
          <PressableScale
            accessibilityLabel={text.member}
            disabled={!canSwitchMembers}
            onPress={() => setMemberOpen(true)}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44 }}
          >
            <View className="flex-row items-center" style={{ gap: 4 }}>
              <Text variant="title">{text.title}</Text>
              {canSwitchMembers ? <ChevronDown color={colors.muted} size={16} strokeWidth={2} /> : null}
            </View>
            {members.length > 1 ? (
              <Text tone="muted" variant="labelSm">
                {members.find((member) => member.id === selectedMemberId)?.firstName}
              </Text>
            ) : null}
          </PressableScale>
          <IconButton accessibilityLabel={text.addTracker} icon={Plus} onPress={() => setAddOpen(true)} />
        </View>

        <DayStrip
          days={weekDays}
          onSelect={(dayValue) => setSelectedKey(toDateKey(dayValue))}
          selected={selectedDay}
        />
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.screen,
          paddingBottom: layout.tabClearance,
          gap: spacing.section,
        }}
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={() => {
              void bootstrap.refetch();
              void dayQuery.refetch();
            }}
            refreshing={refreshing}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {(bootstrap.isError || dayQuery.isError) && !day ? (
          <ErrorState
            body={t('trackers.errorBody')}
            onRetry={() => {
              void bootstrap.refetch();
              void dayQuery.refetch();
            }}
            title={t('trackers.errorTitle')}
          />
        ) : dayQuery.isPending && !day ? (
          <View style={{ gap: 12 }}>
            <SkeletonBone height={220} radius={24} width="100%" />
            <SkeletonBone height={220} radius={24} width="100%" />
            <SkeletonBone height={118} radius={24} width="100%" />
          </View>
        ) : day ? (
          <>
            <HydrationCard
              key={`water-${selectedMemberId}-${selectedKey}`}
              data={day.hydration}
              onAdd={(amountMl) => post('water', { amountMl })}
              onOpenSettings={() => setWaterSettingsOpen(true)}
            />
            <WalkingCard
              key={`walk-${selectedMemberId}-${selectedKey}`}
              data={day.walking}
              onRequestPermission={() => setHealthOpen(true)}
              selectedDay={selectedDay}
              weekDays={weekDays}
            />
            <MiniTrackersGrid
              bloodPressure={day.bloodPressure}
              heart={day.heart}
              onEditBloodPressure={() => setBpOpen(true)}
              onEditWeight={() => setWeightOpen(true)}
              sleep={day.sleep}
              weight={day.weight}
            />
            <SuggestedTrackers
              items={day.suggested}
              onToggle={(id, enabled) => {
                post('settings', { suggestedId: id, enabled });
                if (enabled && id === 'medication') {
                  const med = day.suggested.find((item) => item.id === 'medication');
                  if (med?.medicationName && med.dose && med.times) {
                    void scheduleMedicationReminders({
                      name: med.medicationName,
                      dose: med.dose,
                      times: med.times,
                    });
                  }
                }
              }}
            />
          </>
        ) : null}
      </ScrollView>

      {day ? (
        <>
          <HydrationSettingsSheet
            data={day.hydration}
            onClose={() => setWaterSettingsOpen(false)}
            onSave={(goalMl, reminderIntervalHours) => {
              post('settings', { goalMl, reminderIntervalHours });
              void scheduleWaterReminders(reminderIntervalHours);
            }}
            visible={waterSettingsOpen}
          />
          <BloodPressureSheet
            initialDiastolic={day.bloodPressure?.diastolic}
            initialSystolic={day.bloodPressure?.systolic}
            onClose={() => setBpOpen(false)}
            onSave={(systolic, diastolic) => post('bloodPressure', { systolic, diastolic })}
            visible={bpOpen}
          />
          <WeightSheet
            initialKg={day.weight.kg}
            key={`weight-${selectedMemberId}-${day.date}`}
            onClose={() => setWeightOpen(false)}
            onSave={(weightKg) => post('weight', { weightKg })}
            visible={weightOpen}
          />
          <AddTrackerSheet
            onClose={() => setAddOpen(false)}
            onEnable={(id: SuggestedTrackerId) => post('settings', { suggestedId: id, enabled: true })}
            suggested={day.suggested}
            visible={addOpen}
          />
        </>
      ) : null}

      <HealthPermissionSheet
        onAllow={() => void dayQuery.refetch()}
        onClose={() => setHealthOpen(false)}
        visible={healthOpen}
      />
      <MemberSwitcherSheet
        members={members}
        onClose={() => setMemberOpen(false)}
        onSelect={setMemberId}
        selectedId={selectedMemberId}
        visible={memberOpen}
      />
    </View>
  );
}

const iconButtonStyle = {
  width: layout.iconButton,
  height: layout.iconButton,
  borderRadius: layout.iconButton / 2,
  backgroundColor: colors.surface,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  ...shadow.icon,
};
