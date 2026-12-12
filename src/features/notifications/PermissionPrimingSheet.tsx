import { Image } from 'expo-image';
import { View } from 'react-native';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useNotificationsCopy } from '@/features/notifications/copy';
import {
  ensureIosCategories,
  ensureNotificationChannels,
} from '@/features/notifications/delivery/channels';
import { requestNotificationPermission } from '@/features/notifications/delivery/permissions';
import { syncPushToken } from '@/features/notifications/delivery/push';
import { useNotificationsStore } from '@/features/notifications/store';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, spacing } from '@/theme/tokens';

export function PermissionPrimingSheet() {
  const text = useNotificationsCopy();
  const locale = useLocaleStore((s) => s.locale);
  const visible = useNotificationsStore((s) => s.primingVisible);
  const reason = useNotificationsStore((s) => s.primingReason);
  const closePriming = useNotificationsStore((s) => s.closePriming);
  const markPermissionPrimed = useNotificationsStore((s) => s.markPermissionPrimed);
  const setPermissionStatus = useNotificationsStore((s) => s.setPermissionStatus);

  async function enable() {
    const status = await requestNotificationPermission({
      provisional: reason !== 'booking',
    });
    setPermissionStatus(status);
    await markPermissionPrimed();
    if (status === 'granted' || status === 'provisional') {
      await ensureNotificationChannels();
      await ensureIosCategories();
      await syncPushToken({ locale });
    }
    closePriming();
  }

  return (
    <BottomSheet onClose={closePriming} title={undefined} visible={visible}>
      <View style={{ alignItems: 'center', gap: 14, paddingBottom: 8 }}>
        <Image
          contentFit="contain"
          source={require('../../../assets/bot.png')}
          style={{ width: 88, height: 88 }}
        />
        <Text style={{ textAlign: 'center' }} variant="title">
          {reason === 'water' ? text.priming.waterTitle : text.priming.title}
        </Text>
        <Text style={{ textAlign: 'center' }} tone="muted" variant="bodySm">
          {text.priming.body}
        </Text>
        <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 4 }}>
          {text.priming.benefits.map((line) => (
            <View
              key={line}
              style={{
                flexDirection: 'row',
                alignItems: 'flex-start',
                gap: 10,
                paddingHorizontal: spacing[1],
              }}
            >
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: colors.primary,
                  marginTop: 6,
                }}
              />
              <Text style={{ flex: 1 }} variant="bodySm">
                {line}
              </Text>
            </View>
          ))}
        </View>
        <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 8 }}>
          <Button fill label={text.priming.cta} onPress={() => void enable()} />
          <Button
            fill
            label={text.priming.later}
            onPress={() => {
              void markPermissionPrimed();
              closePriming();
            }}
            variant="ghost"
          />
        </View>
      </View>
    </BottomSheet>
  );
}
