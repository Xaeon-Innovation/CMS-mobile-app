import { fetchNotificationSettings } from '@/features/notifications/api';
import {
  cancelAllLocalNotifications,
  scheduleMedicationRemindersLocal,
  scheduleWaterRemindersLocal,
} from '@/features/notifications/delivery/local';
import {
  getPermissionStatus,
  requestNotificationPermission,
} from '@/features/notifications/delivery/permissions';
import { useNotificationsStore } from '@/features/notifications/store';
import { useLocaleStore } from '@/stores/locale-store';

export async function ensureNotificationPermission(): Promise<boolean> {
  const current = await getPermissionStatus();
  useNotificationsStore.getState().setPermissionStatus(current);
  if (current === 'granted' || current === 'provisional') return true;

  // Never request cold — open priming sheet instead when user enables water.
  useNotificationsStore.getState().openPriming('water');
  return false;
}

export async function scheduleWaterReminders(intervalHours: number): Promise<void> {
  const status = await getPermissionStatus();
  if (status !== 'granted' && status !== 'provisional') {
    useNotificationsStore.getState().openPriming('water');
    return;
  }
  const settings = await fetchNotificationSettings();
  const locale = useLocaleStore.getState().locale;
  await scheduleWaterRemindersLocal({
    settings: {
      ...settings,
      waterEnabled: true,
      waterIntervalHours: intervalHours,
    },
    locale,
    goalReached: false,
  });
}

export async function scheduleMedicationReminders(input: {
  name: string;
  dose: string;
  times: string[];
}): Promise<void> {
  let status = await getPermissionStatus();
  if (status !== 'granted' && status !== 'provisional') {
    status = await requestNotificationPermission();
    useNotificationsStore.getState().setPermissionStatus(status);
  }
  if (status !== 'granted' && status !== 'provisional') return;
  const locale = useLocaleStore.getState().locale;
  await scheduleMedicationRemindersLocal({ ...input, locale });
}

export async function cancelTrackerNotifications(): Promise<void> {
  await cancelAllLocalNotifications();
}
