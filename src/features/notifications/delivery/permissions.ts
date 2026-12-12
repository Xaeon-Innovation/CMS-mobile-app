import { Platform } from 'react-native';

import { trackNotification } from '@/features/notifications/analytics';
import type { PermissionStatus } from '@/features/notifications/types';

export async function getPermissionStatus(): Promise<PermissionStatus> {
  if (Platform.OS === 'web') return 'denied';
  try {
    const Notifications = await import('expo-notifications');
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return 'granted';
    if (current.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
      return 'provisional';
    }
    if (current.status === 'denied') return 'denied';
    return 'undetermined';
  } catch {
    return 'undetermined';
  }
}

export async function requestNotificationPermission(options?: {
  provisional?: boolean;
}): Promise<PermissionStatus> {
  if (Platform.OS === 'web') {
    trackNotification('permission_prompt_denied', { platform: 'web' });
    return 'denied';
  }
  try {
    const Notifications = await import('expo-notifications');
    trackNotification('permission_prompt_shown', {});
    const next = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
        allowProvisional: options?.provisional ?? false,
      },
    });
    if (next.granted) {
      trackNotification('permission_prompt_accepted', {});
      return 'granted';
    }
    if (next.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
      trackNotification('permission_prompt_accepted', { provisional: true });
      return 'provisional';
    }
    trackNotification('permission_prompt_denied', {});
    return 'denied';
  } catch {
    trackNotification('permission_prompt_denied', { error: true });
    return 'denied';
  }
}
