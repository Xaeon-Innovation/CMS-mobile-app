import type {
  AccountNotificationSettings,
  NotificationTypeKey,
  OfferFrequency,
  ReminderOffset,
} from '@/features/notifications/types';

/** Types the user cannot disable (must match catalog.canDisable === false). */
export const REQUIRED_TYPES = new Set<NotificationTypeKey>([
  'visit_rescheduled',
  'visit_cancelled',
  'security',
]);

function parseTimeToMinutes(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

export function isWithinQuietHours(
  now: Date,
  quietStart: string,
  quietEnd: string,
): boolean {
  const mins = now.getHours() * 60 + now.getMinutes();
  const start = parseTimeToMinutes(quietStart);
  const end = parseTimeToMinutes(quietEnd);
  if (start === end) return false;
  if (start < end) return mins >= start && mins < end;
  return mins >= start || mins < end;
}

export function shouldDeliverNow(input: {
  type: NotificationTypeKey;
  settings: AccountNotificationSettings;
  now?: Date;
  visitStartsAt?: string | null;
}): boolean {
  const now = input.now ?? new Date();
  if (!input.settings.quietHoursEnabled) return true;
  if (!isWithinQuietHours(now, input.settings.quietStart, input.settings.quietEnd)) {
    return true;
  }
  if (REQUIRED_TYPES.has(input.type)) return true;
  if (
    (input.type === 'visit_reminder_2h' || input.type === 'visit_reminder_24h') &&
    input.visitStartsAt
  ) {
    const ms = new Date(input.visitStartsAt).getTime() - now.getTime();
    if (ms > 0 && ms <= 2 * 3600_000) return true;
  }
  return false;
}

export function holdUntilQuietEnds(
  now: Date,
  quietEnd: string,
): Date {
  const endMins = parseTimeToMinutes(quietEnd);
  const next = new Date(now);
  next.setSeconds(0, 0);
  next.setHours(Math.floor(endMins / 60), endMins % 60, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next;
}

/** Max 2 offer pushes per week; never same day as a visit reminder for the same member. */
export function canSendOfferPush(input: {
  frequency: OfferFrequency;
  offersSentThisWeek: number;
  memberHadVisitReminderToday: boolean;
  isBigOffer?: boolean;
}): boolean {
  if (input.memberHadVisitReminderToday) return false;
  if (input.frequency === 'weekly_digest') return input.offersSentThisWeek < 1;
  if (input.frequency === 'big_only') {
    return Boolean(input.isBigOffer) && input.offersSentThisWeek < 1;
  }
  return input.offersSentThisWeek < 2;
}

export function reminderOffsetMs(offset: ReminderOffset): number {
  switch (offset) {
    case '24h':
      return 24 * 3600_000;
    case '2h':
      return 2 * 3600_000;
    case '1h':
      return 3600_000;
    case '30m':
      return 30 * 60_000;
  }
}

export function visitReminderFireAt(startsAt: string, offset: ReminderOffset): Date {
  return new Date(new Date(startsAt).getTime() - reminderOffsetMs(offset));
}

export function visitReminderIdentifier(visitId: string, offset: ReminderOffset) {
  return `visit_${visitId}_${offset}`;
}

/**
 * Build the next 48h of water reminder times between wake and sleep,
 * skipping if goal already reached or water logged in the last 45 min.
 */
export function buildWaterReminderTimes(input: {
  now: Date;
  intervalHours: number;
  wakeTime: string;
  sleepTime: string;
  goalReached: boolean;
  lastLoggedAt?: string | null;
  horizonHours?: number;
}): Date[] {
  if (input.goalReached) return [];
  if (input.lastLoggedAt) {
    const age = input.now.getTime() - new Date(input.lastLoggedAt).getTime();
    if (age >= 0 && age < 45 * 60_000) return [];
  }

  const intervalMs = Math.max(1, input.intervalHours) * 3600_000;
  const horizon = (input.horizonHours ?? 48) * 3600_000;
  const wake = parseTimeToMinutes(input.wakeTime);
  const sleep = parseTimeToMinutes(input.sleepTime);
  const results: Date[] = [];
  let cursor = new Date(input.now.getTime() + 60_000);

  while (cursor.getTime() - input.now.getTime() <= horizon) {
    const mins = cursor.getHours() * 60 + cursor.getMinutes();
    const inWindow =
      wake <= sleep ? mins >= wake && mins < sleep : mins >= wake || mins < sleep;
    if (inWindow) {
      results.push(new Date(cursor));
      cursor = new Date(cursor.getTime() + intervalMs);
    } else {
      // Jump to next wake
      const next = new Date(cursor);
      next.setSeconds(0, 0);
      next.setHours(Math.floor(wake / 60), wake % 60, 0, 0);
      if (next <= cursor) next.setDate(next.getDate() + 1);
      cursor = next;
    }
  }
  return results;
}

export function stepsNudgeEligible(current: number, goal: number): boolean {
  if (goal <= 0) return false;
  return current / goal < 0.7;
}

export function typeEnabledInSettings(
  type: NotificationTypeKey,
  settings: AccountNotificationSettings,
): boolean {
  if (REQUIRED_TYPES.has(type)) return true;
  switch (type) {
    case 'visit_confirmed':
    case 'visit_reminder_24h':
    case 'visit_reminder_2h':
      return settings.appointmentReminders;
    case 'visit_checkin_open':
      return settings.checkinTips;
    case 'visit_follow_up':
      return settings.followUpReminders;
    case 'visit_feedback':
      return settings.visitFeedback;
    case 'water_reminder':
      return settings.waterEnabled;
    case 'steps_nudge':
      return settings.stepsNudgeEnabled;
    case 'medication_reminder':
      return settings.medicationEnabled;
    case 'tracker_checkin':
      return settings.trackerCheckinEnabled;
    case 'weekly_health_summary':
      return settings.weeklySummaryEnabled;
    case 'offer_personalized':
    case 'offer_family':
      return settings.offersEnabled && settings.marketingConsent;
    case 'offer_expiring':
      return settings.offerExpiringEnabled;
    case 'points_earned':
    case 'visit_completed_points':
      return settings.pointsEarned;
    case 'tier_upgraded':
      return settings.tierUpdates;
    case 'points_expiring':
      return settings.pointsExpiring;
    case 'ai_follow_up':
      return settings.aiFollowUp;
    case 'transport_assigned':
    case 'coordinator_assigned':
      return settings.transportUpdates;
    case 'announcements':
      return settings.announcements;
    case 'family_member_added':
    case 'family_member_updated':
    case 'family_member_removed':
      return settings.familyChanges;
    case 'transfer_invite_sent':
    case 'transfer_invite_accepted':
    case 'transfer_invite_expired':
    case 'booking_by_family':
      return settings.invites;
    default:
      return true;
  }
}
