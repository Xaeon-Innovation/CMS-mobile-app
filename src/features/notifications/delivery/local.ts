import { Platform } from 'react-native';

import type { AccountNotificationSettings, ReminderOffset } from '@/features/notifications/types';
import {
  buildWaterReminderTimes,
  visitReminderFireAt,
  visitReminderIdentifier,
} from '@/features/notifications/rules';
import {
  categoryToChannelId,
  typeToIosCategory,
} from '@/features/notifications/delivery/channels';
import { getPermissionStatus } from '@/features/notifications/delivery/permissions';
import { notificationsCopyFor } from '@/features/notifications/copy';
import type { Locale } from '@/stores/locale-store';

const WATER_PREFIX = 'water_';
const MED_PREFIX = 'med_';
const TRACKER_PREFIX = 'tracker_';

async function canSchedule(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const status = await getPermissionStatus();
  return status === 'granted' || status === 'provisional';
}

export async function cancelScheduledByPrefix(prefix: string): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const Notifications = await import('expo-notifications');
    const all = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      all
        .filter((item) => String(item.identifier).startsWith(prefix))
        .map((item) => Notifications.cancelScheduledNotificationAsync(item.identifier)),
    );
  } catch {
    // ignore
  }
}

export async function scheduleWaterRemindersLocal(input: {
  settings: AccountNotificationSettings;
  locale: Locale;
  goalReached: boolean;
  lastLoggedAt?: string | null;
}): Promise<number> {
  if (!input.settings.waterEnabled) {
    await cancelScheduledByPrefix(WATER_PREFIX);
    return 0;
  }
  if (!(await canSchedule())) return 0;

  const Notifications = await import('expo-notifications');
  await cancelScheduledByPrefix(WATER_PREFIX);

  const times = buildWaterReminderTimes({
    now: new Date(),
    intervalHours: input.settings.waterIntervalHours,
    wakeTime: input.settings.waterWakeTime,
    sleepTime: input.settings.waterSleepTime,
    goalReached: input.settings.waterSkipIfGoal && input.goalReached,
    lastLoggedAt: input.lastLoggedAt,
  });

  const text = notificationsCopyFor(input.locale);
  let count = 0;
  for (const [index, when] of times.entries()) {
    const id = `${WATER_PREFIX}${when.getTime()}_${index}`;
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: {
        title: text.rows.drinkWater,
        body: text.rows.drinkWaterBody,
        categoryIdentifier: typeToIosCategory('water_reminder'),
        sound: input.settings.waterSound === 'silent' ? undefined : true,
        data: {
          type: 'water_reminder',
          route: '/trackers',
          category: 'health',
          notificationId: id,
        },
        ...(Platform.OS === 'android'
          ? { channelId: categoryToChannelId('health') }
          : null),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: when,
      },
    });
    count += 1;
  }
  return count;
}

export async function scheduleMedicationRemindersLocal(input: {
  name: string;
  dose: string;
  times: string[];
  locale: Locale;
}): Promise<void> {
  if (!(await canSchedule())) return;
  const Notifications = await import('expo-notifications');
  await cancelScheduledByPrefix(MED_PREFIX);
  const text = notificationsCopyFor(input.locale);

  for (const time of input.times) {
    const [hour, minute] = time.split(':').map(Number);
    if (!Number.isFinite(hour) || !Number.isFinite(minute)) continue;
    const id = `${MED_PREFIX}${time}`;
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: {
        title: input.name,
        body: `${input.dose} · ${text.rows.medicationBody}`,
        categoryIdentifier: typeToIosCategory('medication_reminder'),
        data: {
          type: 'medication_reminder',
          route: '/trackers',
          category: 'health',
          notificationId: id,
        },
        ...(Platform.OS === 'android'
          ? { channelId: categoryToChannelId('health') }
          : null),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  }
}

export async function scheduleVisitReminderLocal(input: {
  visitId: string;
  startsAt: string;
  offset: ReminderOffset;
  title: string;
  body: string;
  memberId: string;
}): Promise<void> {
  if (!(await canSchedule())) return;
  const fireAt = visitReminderFireAt(input.startsAt, input.offset);
  if (fireAt.getTime() <= Date.now()) return;

  const Notifications = await import('expo-notifications');
  const id = visitReminderIdentifier(input.visitId, input.offset);
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // ignore missing
  }
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: {
      title: input.title,
      body: input.body,
      categoryIdentifier: typeToIosCategory(`visit_reminder_${input.offset}`),
      data: {
        type: `visit_reminder_${input.offset}`,
        route: '/visit/[id]',
        params: { id: input.visitId },
        memberId: input.memberId,
        notificationId: id,
        category: 'visits',
      },
      ...(Platform.OS === 'android'
        ? { channelId: categoryToChannelId('visits') }
        : null),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: fireAt,
    },
  });
}

export async function cancelVisitReminders(visitId: string): Promise<void> {
  if (Platform.OS === 'web') return;
  const offsets: ReminderOffset[] = ['24h', '2h', '1h', '30m'];
  try {
    const Notifications = await import('expo-notifications');
    await Promise.all(
      offsets.map((offset) =>
        Notifications.cancelScheduledNotificationAsync(visitReminderIdentifier(visitId, offset)),
      ),
    );
  } catch {
    // ignore
  }
}

export async function scheduleTrackerCheckinLocal(input: {
  hour: number;
  minute: number;
  title: string;
  body: string;
}): Promise<void> {
  if (!(await canSchedule())) return;
  const Notifications = await import('expo-notifications');
  const id = `${TRACKER_PREFIX}daily`;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // ignore
  }
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: {
      title: input.title,
      body: input.body,
      data: {
        type: 'tracker_checkin',
        route: '/trackers',
        category: 'health',
        notificationId: id,
      },
      ...(Platform.OS === 'android'
        ? { channelId: categoryToChannelId('health') }
        : null),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: input.hour,
      minute: input.minute,
    },
  });
}

export async function listScheduledLocalNotifications() {
  if (Platform.OS === 'web') return [];
  try {
    const Notifications = await import('expo-notifications');
    return Notifications.getAllScheduledNotificationsAsync();
  } catch {
    return [];
  }
}

export async function fireScheduledNow(identifier: string): Promise<void> {
  if (Platform.OS === 'web') return;
  const Notifications = await import('expo-notifications');
  const all = await Notifications.getAllScheduledNotificationsAsync();
  const match = all.find((item) => item.identifier === identifier);
  if (!match) return;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: match.content.title ?? undefined,
      body: match.content.body ?? undefined,
      data: match.content.data,
      categoryIdentifier: match.content.categoryIdentifier ?? undefined,
      sound: true,
    },
    trigger: null,
  });
}

export async function cancelAllLocalNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const Notifications = await import('expo-notifications');
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // ignore
  }
}

/** Re-schedule from settings after water log / goal / preference change. */
export async function resyncLocalSchedules(input: {
  settings: AccountNotificationSettings;
  locale: Locale;
  goalReached?: boolean;
  lastLoggedAt?: string | null;
}): Promise<void> {
  await scheduleWaterRemindersLocal({
    settings: input.settings,
    locale: input.locale,
    goalReached: input.goalReached ?? false,
    lastLoggedAt: input.lastLoggedAt,
  });
}
