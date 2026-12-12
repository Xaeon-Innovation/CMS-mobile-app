type NotifEvent =
  | 'notification_sent'
  | 'notification_delivered'
  | 'notification_opened'
  | 'notification_action_tapped'
  | 'notification_dismissed'
  | 'notification_disabled_from_longpress'
  | 'permission_prompt_shown'
  | 'permission_prompt_accepted'
  | 'permission_prompt_denied';

type Props = Record<string, string | number | boolean | null | undefined>;

const buffer: Array<{ event: NotifEvent; props: Props; at: string }> = [];

export function trackNotification(event: NotifEvent, props: Props = {}) {
  const entry = { event, props, at: new Date().toISOString() };
  buffer.push(entry);
  if (__DEV__) {
    // Keep console quiet in production; useful while QA-ing delivery.
    console.info('[notif]', event, props);
  }
}

export function getNotificationAnalyticsBuffer() {
  return [...buffer];
}

export function clearNotificationAnalyticsBuffer() {
  buffer.length = 0;
}
