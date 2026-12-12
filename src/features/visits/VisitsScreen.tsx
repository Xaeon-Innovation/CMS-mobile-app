import { Users } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { IconButton } from '@/components/ui/IconButton';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { openBooking } from '@/features/booking/navigate';
import { MemberFilterSheet } from '@/features/visits/MemberFilterSheet';
import { SegmentedControl } from '@/features/visits/SegmentedControl';
import { VisitsCalendar } from '@/features/visits/VisitsCalendar';
import { VisitsList } from '@/features/visits/VisitsList';
import { useVisitsCopy } from '@/features/visits/copy';
import { getVisitMembers } from '@/features/visits/fixtures';
import { useVisitsQuery } from '@/features/visits/queries';
import type { VisitsFilter, VisitsViewMode } from '@/features/visits/types';
import { colors, layout, spacing } from '@/theme/tokens';

export function VisitsScreen() {
  const text = useVisitsCopy();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<VisitsViewMode>('calendar');
  const [memberId, setMemberId] = useState<string | 'all'>('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selected, setSelected] = useState(() => new Date());

  const filters = useMemo<VisitsFilter>(() => {
    if (mode !== 'calendar') return { memberId };
    const from = new Date(month.getFullYear(), month.getMonth(), 1);
    const to = new Date(month.getFullYear(), month.getMonth() + 1, 0, 23, 59, 59);
    return { memberId, from: from.toISOString(), to: to.toISOString() };
  }, [memberId, mode, month]);

  const visitsQuery = useVisitsQuery(filters);
  const visits = visitsQuery.data ?? [];
  const members = getVisitMembers();
  const refreshing = visitsQuery.isRefetching && !visitsQuery.isPending;

  const header = (
    <View style={{ gap: 14, paddingBottom: 8 }}>
      <View className="flex-row items-center justify-between" style={{ minHeight: layout.iconButton }}>
        <Text variant="display">{text.title}</Text>
        <IconButton
          accessibilityLabel={text.filterMembers}
          icon={Users}
          onPress={() => setFilterOpen(true)}
        />
      </View>
      <SegmentedControl
        onChange={setMode}
        options={[
          { value: 'calendar', label: text.calendar },
          { value: 'list', label: text.list },
        ]}
        value={mode}
      />
    </View>
  );

  const fab = (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        start: spacing.screen,
        end: spacing.screen,
        bottom: layout.tabClearance - 36,
      }}
    >
      <Button fill label={text.bookNew} onPress={() => openBooking()} />
    </View>
  );

  return (
    <View className="flex-1 bg-cream">
      <View
        style={{
          paddingTop: insets.top + spacing[3],
          paddingHorizontal: spacing.screen,
        }}
      >
        {header}
      </View>

      {mode === 'calendar' ? (
        visitsQuery.isError && !visitsQuery.data ? (
          <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: spacing.screen }}>
            <ErrorState
              body={t('visits.errorBody')}
              onRetry={() => void visitsQuery.refetch()}
              title={t('visits.errorTitle')}
            />
          </View>
        ) : (
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: spacing.screen,
            paddingBottom: layout.tabClearance + 56,
            paddingTop: 4,
          }}
          refreshControl={
            <RefreshControl
              onRefresh={() => void visitsQuery.refetch()}
              refreshing={refreshing}
              tintColor={colors.primary}
            />
          }
        >
          {visitsQuery.isPending && !visitsQuery.data ? (
            <View style={{ gap: 12 }}>
              <SkeletonCard />
              <SkeletonCard />
            </View>
          ) : (
          <VisitsCalendar
            month={month}
            onMonthChange={(next) => {
              setMonth(next);
              const stillInMonth =
                selected.getFullYear() === next.getFullYear() && selected.getMonth() === next.getMonth();
              if (!stillInMonth) {
                const today = new Date();
                if (today.getFullYear() === next.getFullYear() && today.getMonth() === next.getMonth()) {
                  setSelected(today);
                } else {
                  setSelected(new Date(next.getFullYear(), next.getMonth(), 1));
                }
              }
            }}
            onSelectDay={setSelected}
            selected={selected}
            visits={visits}
          />
          )}
        </ScrollView>
        )
      ) : (
        <VisitsList
          ListHeaderComponent={<View style={{ height: 4 }} />}
          filters={{ memberId }}
          refreshControl={
            <RefreshControl
              onRefresh={() => void visitsQuery.refetch()}
              refreshing={refreshing}
              tintColor={colors.primary}
            />
          }
        />
      )}

      {fab}

      <MemberFilterSheet
        members={members}
        onChange={setMemberId}
        onClose={() => setFilterOpen(false)}
        value={memberId}
        visible={filterOpen}
      />
    </View>
  );
}
