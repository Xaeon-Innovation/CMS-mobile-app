import { Image } from 'expo-image';
import { View } from 'react-native';

import { Pill } from '@/components/ui/Pill';
import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import type { Offer } from '@/features/home/types';
import { useOffersCopy } from '@/features/offers/copy';
import { formatAed, offerBadge } from '@/features/offers/format';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, shadow } from '@/theme/tokens';

export function OfferRow({ offer, onPress }: { offer: Offer; onPress: () => void }) {
  const text = useOffersCopy();
  const locale = useLocaleStore((state) => state.locale);
  const badge = offerBadge(offer, text.free, text.package);

  return (
    <PressableScale
      accessibilityLabel={offer.title}
      onPress={onPress}
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.card,
        padding: 10,
        flexDirection: 'row',
        gap: 12,
        ...shadow.card,
      }}
    >
      <Image
        contentFit="cover"
        source={{ uri: offer.imageUrl }}
        style={{ width: 86, height: 86, borderRadius: 18, backgroundColor: colors.surface2 }}
      />
      <View style={{ flex: 1, gap: 4, justifyContent: 'center' }}>
        <Pill label={badge.label} tone={badge.tone} />
        <Text numberOfLines={2} variant="title">
          {offer.title}
        </Text>
        <Text numberOfLines={1} tone="muted" variant="labelSm">
          {offer.hospital.name}
        </Text>
        {offer.priceAed != null ? (
          <View className="flex-row items-center" style={{ gap: 8, marginTop: 2 }}>
            <Text tone="deep" variant="title">
              {offer.priceAed === 0 ? text.free : formatAed(offer.priceAed, locale)}
            </Text>
            {offer.originalPriceAed != null && offer.originalPriceAed > (offer.priceAed ?? 0) ? (
              <Text style={{ textDecorationLine: 'line-through' }} tone="faint" variant="label">
                {formatAed(offer.originalPriceAed, locale)}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </PressableScale>
  );
}

export function OfferRowSkeleton() {
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.card,
        padding: 10,
        flexDirection: 'row',
        gap: 12,
        ...shadow.card,
      }}
    >
      <View style={{ width: 86, height: 86, borderRadius: 18, backgroundColor: colors.primaryTint }} />
      <View style={{ flex: 1, gap: 8, justifyContent: 'center' }}>
        <View style={{ width: 72, height: 22, borderRadius: radius.pill, backgroundColor: colors.primaryTint }} />
        <View style={{ width: '88%', height: 16, borderRadius: 8, backgroundColor: colors.primaryTint }} />
        <View style={{ width: '42%', height: 12, borderRadius: 8, backgroundColor: colors.primaryTint }} />
        <View style={{ width: '56%', height: 14, borderRadius: 8, backgroundColor: colors.primaryTint }} />
      </View>
    </View>
  );
}
