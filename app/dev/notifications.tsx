import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Text } from '@/components/ui/Text';
import {
  fireScheduledNow,
  listScheduledLocalNotifications,
} from '@/features/notifications/delivery/local';
import { getNotificationAnalyticsBuffer } from '@/features/notifications/analytics';
import { ChevronLeft } from 'lucide-react-native';
import { mirrorStyle } from '@/lib/direction';
import { colors, spacing } from '@/theme/tokens';

type Scheduled = Awaited<ReturnType<typeof listScheduledLocalNotifications>>[number];

export default function NotificationDebugScreen() {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<Scheduled[]>([]);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    setBusy(true);
    try {
      const next = await listScheduledLocalNotifications();
      setItems(next);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!__DEV__) {
    return (
      <View className="flex-1 bg-cream items-center justify-center">
        <Text>Debug only</Text>
      </View>
    );
  }

  const analytics = getNotificationAnalyticsBuffer().slice(-12).reverse();

  return (
    <View className="flex-1 bg-cream" style={{ paddingTop: insets.top + spacing[2] }}>
      <View
        className="flex-row items-center"
        style={{ paddingHorizontal: spacing.screen, marginBottom: 12, gap: 8 }}
      >
        <IconButton
          accessibilityLabel="Back"
          icon={ChevronLeft}
          onPress={() => router.back()}
          style={mirrorStyle()}
        />
        <Text style={{ flex: 1 }} variant="title">
          Scheduled notifications
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.screen,
          paddingBottom: insets.bottom + 24,
          gap: 12,
        }}
      >
        <Button fill label={busy ? 'Refreshing…' : 'Refresh'} onPress={() => void refresh()} size="sm" />

        {items.length === 0 ? (
          <Text tone="muted" variant="bodySm">
            No local notifications scheduled.
          </Text>
        ) : (
          items.map((item) => (
            <View
              key={item.identifier}
              style={{
                backgroundColor: colors.surface,
                borderRadius: 16,
                padding: 12,
                gap: 8,
              }}
            >
              <Text variant="label">{item.identifier}</Text>
              <Text tone="muted" variant="labelSm">
                {item.content.title}
              </Text>
              <Text tone="faint" variant="labelSm" numberOfLines={2}>
                {item.content.body}
              </Text>
              <Button
                label="Fire now"
                onPress={() => void fireScheduledNow(item.identifier).then(refresh)}
                size="sm"
                variant="soft"
              />
            </View>
          ))
        )}

        <Text style={{ marginTop: 8 }} variant="title">
          Analytics buffer
        </Text>
        {analytics.map((entry, index) => (
          <Text key={`${entry.at}-${index}`} tone="muted" variant="labelSm">
            {entry.event} · {entry.at}
          </Text>
        ))}
      </ScrollView>
    </View>
  );
}
