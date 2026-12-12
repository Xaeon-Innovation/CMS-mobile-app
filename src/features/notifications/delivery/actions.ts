import { Linking } from 'react-native';

import { performNotificationAction } from '@/features/notifications/api';
import { trackNotification } from '@/features/notifications/analytics';
import {
  openNotificationRoute,
  parseNotificationData,
} from '@/features/notifications/delivery/deep-link';
import { scheduleWaterRemindersLocal } from '@/features/notifications/delivery/local';
import { getSettingsState } from '@/features/notifications/fixtures';
import { useLocaleStore } from '@/stores/locale-store';

export async function handleNotificationAction(input: {
  actionId: string;
  data: unknown;
}): Promise<void> {
  const payload = parseNotificationData(input.data);
  const notificationId = payload.notificationId ?? 'local';
  const actionId = input.actionId;

  trackNotification('notification_action_tapped', {
    actionId,
    type: payload.type,
    notificationId,
  });

  if (actionId === 'expo.modules.notifications.actions.DEFAULT' || actionId === 'default') {
    openNotificationRoute(payload);
    return;
  }

  switch (actionId) {
    case 'directions': {
      const lat = (payload as { lat?: number }).lat;
      const lng = (payload as { lng?: number }).lng;
      const query =
        typeof lat === 'number' && typeof lng === 'number'
          ? `${lat},${lng}`
          : 'hospital';
      await Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(query)}`);
      break;
    }
    case 'reschedule':
      openNotificationRoute({ ...payload, route: '/book/datetime', params: payload.params });
      break;
    case 'show_card':
      openNotificationRoute({ route: '/card' });
      break;
    case 'view_offer':
      openNotificationRoute({
        ...payload,
        route: payload.offerId || payload.params?.offerId ? '/offer/[id]' : '/(tabs)/offers',
        params: {
          ...(payload.params ?? {}),
          id: payload.offerId ?? payload.params?.offerId ?? payload.params?.id ?? '',
        },
      });
      break;
    case 'call_driver': {
      const phone = (input.data as { phone?: string } | null)?.phone;
      if (phone) await Linking.openURL(`tel:${phone}`);
      break;
    }
    case 'ai_worse':
      openNotificationRoute({
        route: '/(tabs)/ai',
        params: { context: 'worse', ...(payload.params ?? {}) },
      });
      break;
    case 'add_water_250':
    case 'taken':
    case 'snooze_10':
    case 'snooze_30':
    case 'ai_better':
    case 'ai_same':
      await performNotificationAction(notificationId, actionId);
      if (actionId === 'snooze_30' || actionId === 'add_water_250') {
        const locale = useLocaleStore.getState().locale;
        await scheduleWaterRemindersLocal({
          settings: getSettingsState(),
          locale,
          goalReached: false,
          lastLoggedAt: actionId === 'add_water_250' ? new Date().toISOString() : null,
        });
      }
      break;
    case 'book_follow_up':
      openNotificationRoute({ route: '/book/who', params: payload.params });
      break;
    default:
      await performNotificationAction(notificationId, actionId);
      break;
  }
}
