export async function ensureNotificationPermission(): Promise<boolean> {
  return false;
}

export async function scheduleWaterReminders(_intervalHours: number): Promise<void> {
  // Native implementation in notifications.native.ts
}

export async function scheduleMedicationReminders(_input: {
  name: string;
  dose: string;
  times: string[];
}): Promise<void> {
  // Native implementation in notifications.native.ts
}

export async function cancelTrackerNotifications(): Promise<void> {
  // Native implementation in notifications.native.ts
}
