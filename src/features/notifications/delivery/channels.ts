import { Platform } from 'react-native';

export const ANDROID_CHANNELS = [
  { id: 'visits', name: 'Visits', importance: 5 as const, sound: 'default' },
  { id: 'health', name: 'Health', importance: 3 as const, sound: 'soft_drop' },
  { id: 'offers', name: 'Offers', importance: 2 as const, sound: undefined },
  { id: 'rewards', name: 'Rewards', importance: 3 as const, sound: 'default' },
  { id: 'account', name: 'Account', importance: 5 as const, sound: 'default' },
  { id: 'service', name: 'Services', importance: 5 as const, sound: 'default' },
  { id: 'ai', name: 'AI', importance: 3 as const, sound: 'default' },
] as const;

export const IOS_CATEGORIES = {
  VISIT_REMINDER: {
    id: 'VISIT_REMINDER',
    actions: [
      { identifier: 'directions', buttonTitle: 'Directions', options: { opensAppToForeground: true } },
      { identifier: 'reschedule', buttonTitle: 'Reschedule', options: { opensAppToForeground: true } },
    ],
  },
  WATER: {
    id: 'WATER',
    actions: [
      { identifier: 'add_water_250', buttonTitle: '+250 ml', options: { opensAppToForeground: false } },
      { identifier: 'snooze_30', buttonTitle: 'Snooze 30 min', options: { opensAppToForeground: false } },
    ],
  },
  MEDICATION: {
    id: 'MEDICATION',
    actions: [
      { identifier: 'taken', buttonTitle: 'Taken', options: { opensAppToForeground: false } },
      { identifier: 'snooze_10', buttonTitle: 'Snooze 10 min', options: { opensAppToForeground: false } },
    ],
  },
  AI_FOLLOWUP: {
    id: 'AI_FOLLOWUP',
    actions: [
      { identifier: 'ai_better', buttonTitle: 'Better', options: { opensAppToForeground: false } },
      { identifier: 'ai_same', buttonTitle: 'Same', options: { opensAppToForeground: false } },
      { identifier: 'ai_worse', buttonTitle: 'Worse', options: { opensAppToForeground: true } },
    ],
  },
} as const;

export function categoryToChannelId(category: string): string {
  switch (category) {
    case 'visits':
      return 'visits';
    case 'health':
      return 'health';
    case 'offers':
      return 'offers';
    case 'rewards':
      return 'rewards';
    case 'account':
      return 'account';
    case 'service':
      return 'service';
    case 'ai':
      return 'ai';
    default:
      return 'account';
  }
}

export function typeToIosCategory(type: string): string | undefined {
  if (type.startsWith('visit_reminder')) return IOS_CATEGORIES.VISIT_REMINDER.id;
  if (type === 'water_reminder') return IOS_CATEGORIES.WATER.id;
  if (type === 'medication_reminder') return IOS_CATEGORIES.MEDICATION.id;
  if (type === 'ai_follow_up') return IOS_CATEGORIES.AI_FOLLOWUP.id;
  return undefined;
}

export async function ensureNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    const Notifications = await import('expo-notifications');
    for (const channel of ANDROID_CHANNELS) {
      await Notifications.setNotificationChannelAsync(channel.id, {
        name: channel.name,
        importance: channel.importance,
        sound: channel.sound,
        vibrationPattern: [0, 180, 80, 180],
        lightColor: '#4A6F52',
      });
    }
  } catch {
    // Channels are best-effort on web / unsupported hosts.
  }
}

export async function ensureIosCategories(): Promise<void> {
  if (Platform.OS !== 'ios') return;
  try {
    const Notifications = await import('expo-notifications');
    await Notifications.setNotificationCategoryAsync(
      IOS_CATEGORIES.VISIT_REMINDER.id,
      [...IOS_CATEGORIES.VISIT_REMINDER.actions],
    );
    await Notifications.setNotificationCategoryAsync(IOS_CATEGORIES.WATER.id, [
      ...IOS_CATEGORIES.WATER.actions,
    ]);
    await Notifications.setNotificationCategoryAsync(IOS_CATEGORIES.MEDICATION.id, [
      ...IOS_CATEGORIES.MEDICATION.actions,
    ]);
    await Notifications.setNotificationCategoryAsync(IOS_CATEGORIES.AI_FOLLOWUP.id, [
      ...IOS_CATEGORIES.AI_FOLLOWUP.actions,
    ]);
  } catch {
    // ignore
  }
}
