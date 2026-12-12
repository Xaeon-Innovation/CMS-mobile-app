import {
  buildWaterReminderTimes,
  canSendOfferPush,
  holdUntilQuietEnds,
  isWithinQuietHours,
  shouldDeliverNow,
  stepsNudgeEligible,
  visitReminderFireAt,
  visitReminderIdentifier,
} from './rules';
import type { AccountNotificationSettings } from './types';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

function baseSettings(): AccountNotificationSettings {
  return {
    accountId: 'a',
    quietHoursEnabled: true,
    quietStart: '22:30',
    quietEnd: '07:30',
    timezone: 'Asia/Dubai',
    offerFrequency: 'up_to_2',
    interests: [],
    nearbyOnly: false,
    channels: { push: true, sms: false, email: true, whatsapp: false },
    showDetailsOnLockScreen: false,
    marketingConsent: true,
    appointmentReminders: true,
    reminderOffsets: ['24h', '2h'],
    checkinTips: true,
    followUpReminders: true,
    visitFeedback: true,
    waterEnabled: true,
    waterIntervalHours: 2,
    waterWakeTime: '08:00',
    waterSleepTime: '22:00',
    waterSkipIfGoal: true,
    waterSound: 'soft_drop',
    stepsNudgeEnabled: true,
    stepsNudgeTime: '19:00',
    medicationEnabled: true,
    trackerCheckinEnabled: true,
    weeklySummaryEnabled: true,
    offersEnabled: true,
    offerExpiringEnabled: true,
    pointsEarned: true,
    tierUpdates: true,
    pointsExpiring: true,
    aiFollowUp: true,
    transportUpdates: true,
    announcements: false,
    familyChanges: true,
    invites: true,
  };
}

export function runNotificationRulesTests() {
  assert(isWithinQuietHours(new Date('2026-10-16T23:00:00'), '22:30', '07:30'), '23:00 in quiet');
  assert(isWithinQuietHours(new Date('2026-10-16T06:00:00'), '22:30', '07:30'), '06:00 in quiet');
  assert(!isWithinQuietHours(new Date('2026-10-16T10:00:00'), '22:30', '07:30'), '10:00 not quiet');

  const settings = baseSettings();
  assert(
    !shouldDeliverNow({
      type: 'offer_personalized',
      settings,
      now: new Date('2026-10-16T23:15:00'),
    }),
    'offers held in quiet hours',
  );
  assert(
    shouldDeliverNow({
      type: 'security',
      settings,
      now: new Date('2026-10-16T23:15:00'),
    }),
    'security always delivers',
  );
  assert(
    shouldDeliverNow({
      type: 'visit_reminder_2h',
      settings,
      now: new Date('2026-10-16T23:15:00'),
      visitStartsAt: new Date('2026-10-17T00:45:00').toISOString(),
    }),
    'visit under 2h delivers in quiet hours',
  );

  const held = holdUntilQuietEnds(new Date('2026-10-16T23:15:00'), '07:30');
  assert(held.getHours() === 7 && held.getMinutes() === 30, 'hold until quiet end');

  assert(
    canSendOfferPush({
      frequency: 'up_to_2',
      offersSentThisWeek: 1,
      memberHadVisitReminderToday: false,
    }),
    'second offer ok',
  );
  assert(
    !canSendOfferPush({
      frequency: 'up_to_2',
      offersSentThisWeek: 2,
      memberHadVisitReminderToday: false,
    }),
    'cap at 2',
  );
  assert(
    !canSendOfferPush({
      frequency: 'up_to_2',
      offersSentThisWeek: 0,
      memberHadVisitReminderToday: true,
    }),
    'no offer same day as visit reminder',
  );

  const times = buildWaterReminderTimes({
    now: new Date('2026-10-16T09:00:00'),
    intervalHours: 2,
    wakeTime: '08:00',
    sleepTime: '22:00',
    goalReached: false,
    horizonHours: 8,
  });
  assert(times.length > 0, 'water times scheduled');
  assert(
    buildWaterReminderTimes({
      now: new Date('2026-10-16T09:00:00'),
      intervalHours: 2,
      wakeTime: '08:00',
      sleepTime: '22:00',
      goalReached: true,
    }).length === 0,
    'stop after goal',
  );
  assert(
    buildWaterReminderTimes({
      now: new Date('2026-10-16T09:00:00'),
      intervalHours: 2,
      wakeTime: '08:00',
      sleepTime: '22:00',
      goalReached: false,
      lastLoggedAt: new Date('2026-10-16T08:40:00').toISOString(),
    }).length === 0,
    'skip within 45 min of log',
  );

  assert(stepsNudgeEligible(1800, 8000), 'under 70% nudges');
  assert(!stepsNudgeEligible(6000, 8000), 'over 70% no nudge');

  const fire = visitReminderFireAt('2026-10-17T10:30:00.000Z', '2h');
  assert(fire.toISOString() === '2026-10-17T08:30:00.000Z', '2h offset');
  assert(visitReminderIdentifier('visit-1', '24h') === 'visit_visit-1_24h', 'dedupe id');

  return true;
}
