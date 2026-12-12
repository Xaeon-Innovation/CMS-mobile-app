import { MapPin } from 'lucide-react-native';
import { View } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useNotificationsCopy } from '@/features/notifications/copy';
import { localizedBody, localizedTitle, visitCountdownLabel } from '@/features/notifications/format';
import type { NotificationItem } from '@/features/notifications/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius } from '@/theme/tokens';

type Props = {
  item: NotificationItem;
  onPress: () => void;
  onDirections?: () => void;
};

export function UpNextCard({ item, onPress, onDirections }: Props) {
  const text = useNotificationsCopy();
  const locale = useLocaleStore((s) => s.locale);
  const startsAt = String(item.data.startsAt ?? '');
  const countdown = startsAt ? visitCountdownLabel(startsAt, text) : text.upNext;

  return (
    <View
      style={{
        backgroundColor: colors.deep,
        borderRadius: radius.card,
        padding: 16,
        overflow: 'hidden',
        gap: 12,
      }}
    >
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -40,
          end: -24,
          width: 120,
          height: 120,
          borderRadius: 60,
          backgroundColor: 'rgba(255,255,255,0.08)',
        }}
      />
      <PressableScale accessibilityLabel={localizedTitle(item, locale)} onPress={onPress}>
        <View style={{ gap: 12 }}>
          <View
            style={{
              alignSelf: 'flex-start',
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: radius.pill,
              backgroundColor: colors.glass,
              borderWidth: 1,
              borderColor: colors.glassLine,
            }}
          >
            <Text tone="white" variant="labelSm">
              {text.upNext} · {countdown}
            </Text>
          </View>
          <Text numberOfLines={2} tone="white" variant="title">
            {localizedTitle(item, locale)}
          </Text>
          <Text numberOfLines={2} style={{ opacity: 0.85 }} tone="white" variant="label">
            {localizedBody(item, locale)}
          </Text>
        </View>
      </PressableScale>
      {onDirections ? (
        <PressableScale
          onPress={onDirections}
          style={{
            alignSelf: 'flex-start',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: radius.pill,
            backgroundColor: colors.glass,
            borderWidth: 1,
            borderColor: colors.glassLine,
          }}
        >
          <MapPin color={colors.white} size={14} strokeWidth={2} />
          <Text tone="white" variant="labelSm">
            {text.actions.directions}
          </Text>
        </PressableScale>
      ) : null}
    </View>
  );
}
