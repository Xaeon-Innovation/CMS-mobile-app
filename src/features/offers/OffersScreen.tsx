import { router } from 'expo-router';
import { ChevronLeft, Filter, Ticket } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChipGroup } from '@/components/ui/ChipGroup';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import type { Offer } from '@/features/home/types';
import { OfferDetailSheet } from '@/features/offers/OfferDetailSheet';
import { OfferFilterSheet } from '@/features/offers/OfferFilterSheet';
import { OfferRow, OfferRowSkeleton } from '@/features/offers/OfferRow';
import { OffersSearchBar } from '@/features/offers/OffersSearchBar';
import { useOffersCopy } from '@/features/offers/copy';
import { useOffersInfiniteQuery } from '@/features/offers/queries';
import { defaultOfferFilters, type OfferFilters } from '@/features/offers/types';
import { mirrorStyle } from '@/lib/direction';
import { colors, layout, shadow, spacing } from '@/theme/tokens';

export function OffersScreen() {
  const text = useOffersCopy();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [draftQuery, setDraftQuery] = useState('');
  const [filters, setFilters] = useState<OfferFilters>(defaultOfferFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selected, setSelected] = useState<Offer | null>(null);

  const query = useOffersInfiniteQuery(filters);
  const pages = query.data?.pages ?? [];
  const offers = useMemo(() => pages.flatMap((page) => page.items), [pages]);
  const specialties = pages[0]?.specialties ?? [];
  const hospitals = pages[0]?.hospitals ?? [];
  const chipOptions = [{ value: 'all', label: text.all }, ...specialties.map((item) => ({ value: item.id, label: item.label }))];
  const refreshing = query.isRefetching && !query.isPending;
  const showEmpty = !query.isPending && !query.isFetching && !query.isError && offers.length === 0;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const applySearch = () => {
    setFilters((current) => ({ ...current, query: draftQuery.trim() }));
  };

  const clearFilters = () => {
    setDraftQuery('');
    setFilters(defaultOfferFilters);
  };

  return (
    <View className="flex-1 bg-cream">
      <View
        style={{
          paddingTop: insets.top + spacing[3],
          paddingHorizontal: spacing.screen,
          gap: 14,
          paddingBottom: 8,
        }}
      >
        <View className="flex-row items-center" style={{ minHeight: layout.touch }}>
          <PressableScale
            accessibilityLabel={text.back}
            hitSlop={2}
            onPress={goBack}
            style={{
              width: layout.touch,
              height: layout.touch,
              borderRadius: layout.touch / 2,
              backgroundColor: colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
              ...shadow.icon,
            }}
          >
            <View style={mirrorStyle()}>
              <ChevronLeft color={colors.ink} size={18} strokeWidth={1.75} />
            </View>
          </PressableScale>
          <Text style={{ flex: 1, textAlign: 'center' }} variant="title">
            {text.title}
          </Text>
          <IconButton accessibilityLabel={text.filter} icon={Filter} onPress={() => setFilterOpen(true)} />
        </View>

        <OffersSearchBar onChangeText={setDraftQuery} onSubmit={applySearch} value={draftQuery} />

        <ChipGroup
          onChange={(specialtyId) => setFilters((current) => ({ ...current, specialtyId }))}
          options={chipOptions}
          value={filters.specialtyId}
        />
      </View>

      {query.isError && !offers.length ? (
        <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: spacing.screen }}>
          <ErrorState
            body={t('offers.errorBody')}
            onRetry={() => void query.refetch()}
            title={t('offers.errorTitle')}
          />
        </View>
      ) : (
        <FlatList
          contentContainerStyle={{
            paddingHorizontal: spacing.screen,
            paddingBottom: layout.tabClearance,
            gap: 12,
            flexGrow: 1,
          }}
          data={query.isPending ? [] : offers}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            query.isPending ? (
              <View style={{ gap: 12 }}>
                {[0, 1, 2, 3].map((item) => (
                  <OfferRowSkeleton key={item} />
                ))}
              </View>
            ) : showEmpty ? (
              <EmptyState
                actionLabel={text.emptyAction}
                body={text.emptyBody}
                icon={Ticket}
                onAction={clearFilters}
                title={text.emptyTitle}
              />
            ) : null
          }
          ListFooterComponent={
            query.isFetchingNextPage ? (
              <View className="items-center" style={{ paddingVertical: 16, gap: 8 }}>
                <ActivityIndicator color={colors.primary} />
                <Text tone="muted" variant="labelSm">
                  {text.loadingMore}
                </Text>
              </View>
            ) : null
          }
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          onRefresh={() => void query.refetch()}
          refreshing={refreshing}
          renderItem={({ item }) => <OfferRow offer={item} onPress={() => setSelected(item)} />}
          showsVerticalScrollIndicator={false}
        />
      )}

      <OfferDetailSheet offer={selected} onClose={() => setSelected(null)} visible={selected != null} />
      <OfferFilterSheet
        hospitals={hospitals}
        onApply={(next) => setFilters((current) => ({ ...current, ...next, query: current.query, specialtyId: current.specialtyId }))}
        onClose={() => setFilterOpen(false)}
        specialties={specialties}
        value={filters}
        visible={filterOpen}
      />
    </View>
  );
}
