import { View } from 'react-native';

import { Screen } from '@/components/ui/Screen';
import { HealthTrackers } from '@/features/home/HealthTrackers';
import { HeroVideo } from '@/features/home/HeroVideo';
import { HomeHeader } from '@/features/home/HomeHeader';
import {
  ActionsSkeleton,
  HeaderSkeleton,
  HeroSkeleton,
  OfferSkeleton,
  OfflineBanner,
  SectionError,
  TrackersSkeleton,
  VisitSkeleton,
} from '@/features/home/HomeStates';
import { OffersCarousel } from '@/features/home/OffersCarousel';
import { QuickActions } from '@/features/home/QuickActions';
import { UpcomingVisit } from '@/features/home/UpcomingVisit';
import { useHomeQuery, useOffersQuery } from '@/features/home/queries';
import { useOnline } from '@/features/home/use-online';
import { spacing } from '@/theme/tokens';

export default function HomeScreen() {
  const home = useHomeQuery();
  const offers = useOffersQuery();
  const online = useOnline();
  const refreshing = (home.isRefetching || offers.isRefetching) && !home.isPending && !offers.isPending;

  return (
    <Screen
      onRefresh={() => {
        void home.refetch();
        void offers.refetch();
      }}
      refreshing={refreshing}
    >
      {online ? null : <OfflineBanner />}
      <View style={{ gap: spacing.section }}>
        {home.isPending ? <HeaderSkeleton /> : null}
        {home.data ? <HomeHeader member={home.data.member} /> : null}
        {home.isError && !home.data ? <SectionError onRetry={() => void home.refetch()} /> : null}

        {home.isPending ? <HeroSkeleton /> : null}
        {home.data ? <HeroVideo hero={home.data.hero} /> : null}

        {home.isPending ? <ActionsSkeleton /> : <QuickActions />}

        {offers.isPending ? <OfferSkeleton /> : null}
        {offers.data ? <OffersCarousel offers={offers.data} /> : null}
        {offers.isError && !offers.data ? <SectionError onRetry={() => void offers.refetch()} /> : null}

        {home.isPending ? <VisitSkeleton /> : null}
        {home.data ? <UpcomingVisit visit={home.data.upcomingVisit} /> : null}

        {home.isPending ? <TrackersSkeleton /> : null}
        {home.data ? <HealthTrackers revision={home.dataUpdatedAt} trackers={home.data.trackers} /> : null}
      </View>
    </Screen>
  );
}
