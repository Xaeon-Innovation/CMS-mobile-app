export type AnalyticsEventName =
  | 'offer_viewed'
  | 'offer_chosen'
  | 'booking_started'
  | 'booking_step'
  | 'booking_completed'
  | 'sales_code_applied'
  | 'ai_assessment_completed'
  | 'ai_to_booking'
  | 'member_added'
  | 'transfer_invite_sent'
  | 'transfer_invite_claimed';

type AnalyticsProps = Record<string, string | number | boolean | null | undefined>;

type AnalyticsEntry = {
  name: AnalyticsEventName;
  props?: AnalyticsProps;
  at: string;
};

const buffer: AnalyticsEntry[] = [];
const MAX = 200;

export function track(name: AnalyticsEventName, props?: AnalyticsProps) {
  const entry: AnalyticsEntry = { name, props, at: new Date().toISOString() };
  buffer.push(entry);
  if (buffer.length > MAX) buffer.shift();
  if (__DEV__) {
    // eslint-disable-next-line no-console
    console.log(`[analytics] ${name}`, props ?? {});
  }
}

export function getAnalyticsBuffer() {
  return buffer.slice();
}
