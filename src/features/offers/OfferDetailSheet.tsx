import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import { useEffect } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { Text } from '@/components/ui/Text';
import { openBooking } from '@/features/booking/navigate';
import type { Offer } from '@/features/home/types';
import { useOffersCopy } from '@/features/offers/copy';
import { formatAed, formatPointsEarn, formatValidUntil, offerBadge } from '@/features/offers/format';
import { track } from '@/lib/analytics';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius } from '@/theme/tokens';

export function OfferDetailSheet({
  offer,
  visible,
  onClose,
  onChosen,
}: {
  offer: Offer | null;
  visible: boolean;
  onClose: () => void;
  onChosen?: () => void;
}) {
  const text = useOffersCopy();
  const locale = useLocaleStore((state) => state.locale);
  const { height } = useWindowDimensions();

  useEffect(() => {
    if (visible && offer) {
      track('offer_viewed', { offerId: offer.id, source: 'sheet' });
    }
  }, [visible, offer]);

  if (!offer) return null;

  const badge = offerBadge(offer, text.free, text.package);
  const priceLabel =
    offer.priceAed == null ? badge.label : offer.priceAed === 0 ? text.free : formatAed(offer.priceAed, locale);

  return (
    <BottomSheet onClose={onClose} visible={visible}>
      <ScrollView
        contentContainerStyle={{ gap: 16, paddingBottom: 8 }}
        showsVerticalScrollIndicator={false}
        style={{ maxHeight: height * 0.72 }}
      >
        <View style={{ height: 150, borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.deep }}>
          <Image contentFit="cover" source={{ uri: offer.imageUrl }} style={{ width: '100%', height: 150 }} />
          <View style={{ position: 'absolute', top: 12, start: 12 }}>
            <Pill label={offer.hospital.name} tone="glass" />
          </View>
        </View>

        <View className="flex-row" style={{ gap: 12, alignItems: 'flex-start' }}>
          <View style={{ flex: 1, gap: 8 }}>
            <Pill label={badge.label} tone={badge.tone} />
            <Text variant="title">{offer.title}</Text>
            <Text tone="muted" variant="bodySm">
              {offer.description}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 2, minWidth: 92 }}>
            <Text tone="deep" variant="numeralSm">
              {priceLabel}
            </Text>
            {offer.originalPriceAed != null && offer.priceAed != null && offer.originalPriceAed > offer.priceAed ? (
              <Text style={{ textDecorationLine: 'line-through' }} tone="faint" variant="label">
                {formatAed(offer.originalPriceAed, locale)}
              </Text>
            ) : null}
          </View>
        </View>

        <View className="flex-row" style={{ gap: 8 }}>
          <InfoCell label={text.validUntil} value={formatValidUntil(offer.validUntil, locale)} />
          <InfoCell label={text.duration} value={offer.durationLabel} />
          <InfoCell label={text.youEarn} value={formatPointsEarn(offer.pointsBonus, locale, text.pointsEarn)} />
        </View>

        <View style={{ gap: 10 }}>
          {offer.perks.map((perk) => (
            <View key={perk} className="flex-row items-center" style={{ gap: 10 }}>
              <View
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: colors.primarySoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Check color={colors.primary} size={14} strokeWidth={2.5} />
              </View>
              <Text style={{ flex: 1 }} variant="bodySm">
                {perk}
              </Text>
            </View>
          ))}
        </View>

        <Button
          label={text.book}
          onPress={() => {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
              () => undefined,
            );
            track('offer_chosen', { offerId: offer.id, source: 'sheet' });
            onChosen?.();
            onClose();
            openBooking({
              offerId: offer.id,
              hospitalId: offer.hospital.id,
              specialtyId: offer.specialtyId,
            });
          }}
        />
      </ScrollView>
    </BottomSheet>
  );
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.surface2,
        borderRadius: 16,
        paddingHorizontal: 10,
        paddingVertical: 12,
        gap: 4,
      }}
    >
      <Text tone="muted" variant="labelSm">
        {label}
      </Text>
      <Text numberOfLines={2} variant="label">
        {value}
      </Text>
    </View>
  );
}
