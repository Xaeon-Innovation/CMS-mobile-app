import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

import { registerDevice, unregisterDevice } from '@/features/notifications/api';
import { getPermissionStatus } from '@/features/notifications/delivery/permissions';

let cachedToken: string | null = null;

export async function getExpoPushToken(): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  if (!Device.isDevice) return null;
  const status = await getPermissionStatus();
  if (status !== 'granted' && status !== 'provisional') return null;

  try {
    const Notifications = await import('expo-notifications');
    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId ??
      undefined;
    const token = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );
    cachedToken = token.data;
    return token.data;
  } catch {
    return null;
  }
}

export async function syncPushToken(input: {
  locale: string;
  appVersion?: string;
}): Promise<string | null> {
  const token = await getExpoPushToken();
  if (!token) return null;
  const deviceId = Constants.sessionId ?? Device.modelId ?? 'unknown';
  await registerDevice({
    token,
    platform: Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web',
    deviceId: String(deviceId),
    appVersion: input.appVersion ?? Constants.expoConfig?.version ?? '1.0.0',
    locale: input.locale,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  });
  return token;
}

export async function removePushToken(): Promise<void> {
  const token = cachedToken ?? (await getExpoPushToken());
  if (!token) return;
  await unregisterDevice(token);
  cachedToken = null;
}
