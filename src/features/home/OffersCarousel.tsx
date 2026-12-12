import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Clock } from 'lucide-react-native';
import { useState } from 'react';
import { I18nManager, useWindowDimensions, View } from 'react-native';
import { Carousel } from 'react-native-reanimated-carousel';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { Button } from '@/components/ui/Button';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Text } from '@/components/ui/Text';
import { openBooking } from '@/features/booking/navigate';
import { useHomeCopy } from '@/features/home/copy';
import { offerPrice, untilLabel } from '@/features/home/format';
import type { Offer } from '@/features/home/types';
import { track } from '@/lib/analytics';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, spacing } from '@/theme/tokens';

export function OffersCarousel({ offers }: { offers: Offer[] }) {
  const text = useHomeCopy();
  const { width } = useWindowDimensions();
  const cardWidth = width - spacing.screen * 2;
  const [index, setIndex] = useState(0);
  const [touched, setTouched] = useState(false);

  if (offers.length === 0) return null;

  return (
    <View style={{ gap: 12 }}>
      <SectionHeader
        actionLabel={text.seeAllCount(offers.length)}
        onSeeAll={() => router.push('/offers')}
        title={text.offers}
      />
      <View onTouchCancel={() => setTouched(false)} onTouchEnd={() => setTouched(false)} onTouchStart={() => setTouched(true)}>
        <Carousel
          autoplay={offers.length > 1 && !touched}
          autoplayInterval={4000}
          data={offers}
          itemSize={cardWidth}
          loop={offers.length > 1}
          onSnapToItem={(next) => {
            setIndex(next);
            const offer = offers[next];
            if (offer) track('offer_viewed', { offerId: offer.id, source: 'home_carousel' });
          }}
          renderItem={({ item }) => <OfferSlide offer={item} width={cardWidth} />}
          snapMode="page"
          style={{ width: cardWidth, height: 210 }}
        />
      </View>
      <View className="flex-row items-center justify-center" style={{ gap: 6, minHeight: 20 }}>
        {offers.map((offer, dotIndex) => (
          <OfferDot active={dotIndex === index} key={offer.id} />
        ))}
      </View>
    </View>
  );
}

function OfferSlide({ offer, width }: { offer: Offer; width: number }) {
  const text = useHomeCopy();
  const locale = useLocaleStore((state) => state.locale);
  const rtl = I18nManager.isRTL;
  const price = offerPrice(offer, locale);

  return (
    <View style={{ width, height: 210, borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.deep }}>
      <Image contentFit="cover" source={{ uri: offer.imageUrl }} style={{ width, height: 210 }} />
      <LinearGradient
        colors={rtl ? ['transparent', 'rgba(25,40,30,0.82)'] : ['rgba(25,40,30,0.82)', 'transparent']}
        end={{ x: 1, y: 0.5 }}
        start={{ x: 0, y: 0.5 }}
        style={{ position: 'absolute', top: 0, start: 0, end: 0, bottom: 0 }}
      />
      <View
        style={{
          position: 'absolute',
          top: 14,
          start: 14,
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: radius.pill,
          backgroundColor: colors.surface,
        }}
      >
        <Text variant="labelSm">{offer.hospital.name}</Text>
      </View>
      <View style={{ position: 'absolute', start: 14, end: 14, bottom: 14, gap: 6 }}>
        <Text numberOfLines={1} tone="white" variant="numeral">
          {price}
        </Text>
        <Text numberOfLines={2} tone="white" variant="title">
          {offer.title}
        </Text>
        <View className="flex-row items-center" style={{ gap: 6 }}>
          <Clock color={colors.white} size={14} strokeWidth={2} />
          <Text style={{ opacity: 0.85 }} tone="white" variant="labelSm">
            {untilLabel(offer.validUntil, locale, text.until)}
          </Text>
        </View>
        <Button
          label={text.chooseOffer}
          onPress={() => {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
              () => undefined,
            );
            track('offer_chosen', { offerId: offer.id, source: 'home_carousel' });
            openBooking({
              offerId: offer.id,
              hospitalId: offer.hospital.id,
              specialtyId: offer.specialtyId,
            });
          }}
          size="sm"
          variant="white"
        />
      </View>
    </View>
  );
}

function OfferDot({ active }: { active: boolean }) {
  const style = useAnimatedStyle(
    () => ({
      width: withTiming(active ? 20 : 6, { duration: 220 }),
      backgroundColor: active ? colors.primary : colors.primaryTint,
    }),
    [active],
  );

  return <Animated.View style={[{ height: 6, borderRadius: radius.pill }, style]} />;
}
