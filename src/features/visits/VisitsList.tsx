import { CalendarDays } from 'lucide-react-native';
import { useMemo, type ReactElement } from 'react';
import { FlatList, View, type RefreshControlProps } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { openBooking } from '@/features/booking/navigate';
import { useVisitsCopy } from '@/features/visits/copy';
import { useVisitsListInfiniteQuery } from '@/features/visits/queries';
import type { Visit, VisitsFilter } from '@/features/visits/types';
import { VisitRow } from '@/features/visits/VisitRow';
import { layout, spacing } from '@/theme/tokens';

type Row =
  | { type: 'header'; id: string; title: string }
  | { type: 'visit'; id: string; visit: Visit };

export function VisitsList({
  filters,
  refreshControl,
  ListHeaderComponent,
  ListFooterComponent,
}: {
  filters: VisitsFilter;
  refreshControl?: ReactElement<RefreshControlProps>;
  ListHeaderComponent?: ReactElement | null;
  ListFooterComponent?: ReactElement | null;
}) {
  const text = useVisitsCopy();
  const { t } = useTranslation();
  const upcoming = useVisitsListInfiniteQuery(filters, 'upcoming');
  const history = useVisitsListInfiniteQuery(filters, 'history');

  const upcomingItems = useMemo(
    () => (upcoming.data?.pages ?? []).flatMap((page) => page.items),
    [upcoming.data?.pages],
  );
  const historyItems = useMemo(
    () => (history.data?.pages ?? []).flatMap((page) => page.items),
    [history.data?.pages],
  );

  const rows = useMemo(() => {
    const next: Row[] = [];
    if (upcomingItems.length) {
      next.push({ type: 'header', id: 'header-upcoming', title: text.upcoming });
      for (const visit of upcomingItems) next.push({ type: 'visit', id: visit.id, visit });
    }
    if (historyItems.length) {
      next.push({ type: 'header', id: 'header-history', title: text.history });
      for (const visit of historyItems) next.push({ type: 'visit', id: visit.id, visit });
    }
    return next;
  }, [historyItems, text.history, text.upcoming, upcomingItems]);

  const pending = upcoming.isPending || history.isPending;
  const isError = (upcoming.isError || history.isError) && rows.length === 0;
  const showEmpty = !pending && !isError && rows.length === 0;

  const loadMore = () => {
    if (upcoming.hasNextPage && !upcoming.isFetchingNextPage) {
      void upcoming.fetchNextPage();
      return;
    }
    if (history.hasNextPage && !history.isFetchingNextPage) {
      void history.fetchNextPage();
    }
  };

  if (isError) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: spacing.screen }}>
        <ErrorState
          body={t('visits.errorBody')}
          onRetry={() => {
            void upcoming.refetch();
            void history.refetch();
          }}
          title={t('visits.errorTitle')}
        />
      </View>
    );
  }

  return (
    <FlatList
      contentContainerStyle={{
        paddingHorizontal: spacing.screen,
        paddingBottom: layout.tabClearance + 56,
        gap: 10,
        flexGrow: 1,
      }}
      data={pending ? [] : rows}
      keyExtractor={(item) => item.id}
      ListEmptyComponent={
        pending ? (
          <View style={{ gap: 12, paddingVertical: 8 }}>
            {[0, 1, 2, 3].map((item) => (
              <SkeletonCard key={item} />
            ))}
          </View>
        ) : showEmpty ? (
          <EmptyState
            actionLabel={text.emptyAction}
            body={text.emptyBody}
            icon={CalendarDays}
            onAction={() => openBooking()}
            title={text.emptyTitle}
          />
        ) : null
      }
      ListFooterComponent={
        <>
          {upcoming.isFetchingNextPage || history.isFetchingNextPage ? (
            <View style={{ gap: 10, paddingVertical: 8 }}>
              <SkeletonCard />
            </View>
          ) : null}
          {ListFooterComponent}
        </>
      }
      ListHeaderComponent={ListHeaderComponent}
      onEndReached={loadMore}
      onEndReachedThreshold={0.4}
      refreshControl={refreshControl}
      renderItem={({ item }) =>
        item.type === 'header' ? (
          <Text style={{ marginTop: 6 }} variant="title">
            {item.title}
          </Text>
        ) : (
          <VisitRow visit={item.visit} />
        )
      }
    />
  );
}
