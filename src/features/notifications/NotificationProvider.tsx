import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';

import { fetchUnreadCount } from '@/features/notifications/api';
import { trackNotification } from '@/features/notifications/analytics';
import { handleNotificationAction } from '@/features/notifications/delivery/actions';
import {
  ensureIosCategories,
  ensureNotificationChannels,
} from '@/features/notifications/delivery/channels';
import {
  openNotificationRoute,
  parseNotificationData,
} from '@/features/notifications/delivery/deep-link';
import { syncAppBadge } from '@/features/notifications/delivery/badge';
import { getPermissionStatus } from '@/features/notifications/delivery/permissions';
import { syncPushToken } from '@/features/notifications/delivery/push';
import { ForegroundBanner } from '@/features/notifications/ForegroundBanner';
import { PermissionPrimingSheet } from '@/features/notifications/PermissionPrimingSheet';
import { notificationKeys } from '@/features/notifications/queries';
import { useNotificationsStore } from '@/features/notifications/store';
import { useLocaleStore } from '@/stores/locale-store';

async function configureHandler() {
  if (Platform.OS === 'web') return;
  const Notifications = await import('expo-notifications');
  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      const data = parseNotificationData(notification.request.content.data);
      const low =
        data.priority === 'low' ||
        data.category === 'offers' ||
        data.type === 'weekly_health_summary';
      return {
        shouldShowBanner: !low,
        shouldShowList: true,
        shouldPlaySound: !low,
        shouldSetBadge: true,
      };
    },
  });
}

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const locale = useLocaleStore((s) => s.locale);
  const hydrate = useNotificationsStore((s) => s.hydrate);
  const setPermissionStatus = useNotificationsStore((s) => s.setPermissionStatus);
  const showForegroundBanner = useNotificationsStore((s) => s.showForegroundBanner);
  const client = useQueryClient();
  const handledColdStart = useRef(false);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    let responseSub: { remove: () => void } | undefined;
    let receiveSub: { remove: () => void } | undefined;

    async function boot() {
      await configureHandler();
      await ensureNotificationChannels();
      await ensureIosCategories();
      const status = await getPermissionStatus();
      setPermissionStatus(status);
      if (status === 'granted' || status === 'provisional') {
        await syncPushToken({ locale });
      }

      if (Platform.OS === 'web') return;
      const Notifications = await import('expo-notifications');

      receiveSub = Notifications.addNotificationReceivedListener((notification) => {
        const data = parseNotificationData(notification.request.content.data);
        trackNotification('notification_delivered', {
          type: data.type,
          notificationId: data.notificationId,
        });
        const low =
          data.priority === 'low' ||
          data.category === 'offers' ||
          data.type === 'weekly_health_summary';
        if (low && AppState.currentState === 'active') {
          showForegroundBanner({
            title: notification.request.content.title ?? '',
            body: notification.request.content.body ?? '',
            route: data.route ?? '/notifications',
            params: data.params,
          });
        }
        void client.invalidateQueries({ queryKey: notificationKeys.all });
        void fetchUnreadCount().then((r) => syncAppBadge(r.count));
      });

      responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
        void handleNotificationAction({
          actionId: response.actionIdentifier,
          data: response.notification.request.content.data,
        });
        void client.invalidateQueries({ queryKey: notificationKeys.all });
      });

      if (!handledColdStart.current) {
        handledColdStart.current = true;
        const last = await Notifications.getLastNotificationResponseAsync();
        if (last) {
          openNotificationRoute(parseNotificationData(last.notification.request.content.data));
        }
      }

      const unread = await fetchUnreadCount();
      await syncAppBadge(unread.count);
    }

    void boot();
    return () => {
      responseSub?.remove();
      receiveSub?.remove();
    };
  }, [client, locale, setPermissionStatus, showForegroundBanner]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void client.invalidateQueries({ queryKey: notificationKeys.unread });
        void fetchUnreadCount().then((r) => syncAppBadge(r.count));
        void getPermissionStatus().then(setPermissionStatus);
      }
    });
    return () => sub.remove();
  }, [client, setPermissionStatus]);

  return (
    <>
      {children}
      <ForegroundBanner />
      <PermissionPrimingSheet />
    </>
  );
}
