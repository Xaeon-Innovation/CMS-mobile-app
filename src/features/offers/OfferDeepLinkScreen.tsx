import { router, useLocalSearchParams } from 'expo-router';
import { Ticket } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';

import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { SkeletonHero } from '@/components/ui/Skeleton';
import { fetchOfferById } from '@/features/offers/api';
import { OfferDetailSheet } from '@/features/offers/OfferDetailSheet';
import { useOffersCopy } from '@/features/offers/copy';
import { track } from '@/lib/analytics';
import { colors, spacing } from '@/theme/tokens';

export function OfferDeepLinkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const offerId = Array.isArray(id) ? id[0] : id ?? '';
  const { t } = useTranslation();
  const text = useOffersCopy();
  const insets = useSafeAreaInsets();
  const [sheetOpen, setSheetOpen] = useState(true);

  const query = useQuery({
    queryKey: ['offers', 'detail', offerId],
    queryFn: () => fetchOfferById(offerId),
    enabled: Boolean(offerId),
  });

  useEffect(() => {
    if (query.data) {
      track('offer_viewed', { offerId: query.data.id, source: 'deep_link' });
    }
  }, [query.data]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/offers');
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
          body={t('offers.errorBody')}
          onRetry={() => void query.refetch()}
          title={t('offers.errorTitle')}
        />
      </View>
    );
  }

  if (!query.data) {
    return (
      <View
        className="flex-1 bg-cream justify-center"
        style={{ paddingHorizontal: spacing.screen, backgroundColor: colors.cream }}
      >
        <EmptyState
          actionLabel={text.title}
          body={t('offers.errorBody')}
          icon={Ticket}
          onAction={() => router.replace('/(tabs)/offers')}
          title={text.emptyTitle}
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-cream">
      <OfferDetailSheet
        offer={query.data}
        onClose={() => {
          setSheetOpen(false);
          goBack();
        }}
        visible={sheetOpen}
      />
    </View>
  );
}
