import assert from 'node:assert/strict';

function parseTimeToMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function isWithinQuietHours(now, quietStart, quietEnd) {
  const mins = now.getHours() * 60 + now.getMinutes();
  const start = parseTimeToMinutes(quietStart);
  const end = parseTimeToMinutes(quietEnd);
  if (start === end) return false;
  if (start < end) return mins >= start && mins < end;
  return mins >= start || mins < end;
}

function canSendOfferPush({ frequency, offersSentThisWeek, memberHadVisitReminderToday, isBigOffer }) {
  if (memberHadVisitReminderToday) return false;
  if (frequency === 'weekly_digest') return offersSentThisWeek < 1;
  if (frequency === 'big_only') return Boolean(isBigOffer) && offersSentThisWeek < 1;
  return offersSentThisWeek < 2;
}

function buildWaterReminderTimes({
  now,
  intervalHours,
  wakeTime,
  sleepTime,
  goalReached,
  lastLoggedAt,
  horizonHours = 48,
}) {
  if (goalReached) return [];
  if (lastLoggedAt) {
    const age = now.getTime() - new Date(lastLoggedAt).getTime();
    if (age >= 0 && age < 45 * 60_000) return [];
  }
  const intervalMs = Math.max(1, intervalHours) * 3600_000;
  const horizon = horizonHours * 3600_000;
  const wake = parseTimeToMinutes(wakeTime);
  const sleep = parseTimeToMinutes(sleepTime);
  const results = [];
  let cursor = new Date(now.getTime() + 60_000);
  while (cursor.getTime() - now.getTime() <= horizon) {
    const mins = cursor.getHours() * 60 + cursor.getMinutes();
    const inWindow = wake <= sleep ? mins >= wake && mins < sleep : mins >= wake || mins < sleep;
    if (inWindow) {
      results.push(new Date(cursor));
      cursor = new Date(cursor.getTime() + intervalMs);
    } else {
      const next = new Date(cursor);
      next.setSeconds(0, 0);
      next.setHours(Math.floor(wake / 60), wake % 60, 0, 0);
      if (next <= cursor) next.setDate(next.getDate() + 1);
      cursor = next;
    }
  }
  return results;
}

assert.equal(isWithinQuietHours(new Date('2026-10-16T23:00:00'), '22:30', '07:30'), true);
assert.equal(isWithinQuietHours(new Date('2026-10-16T10:00:00'), '22:30', '07:30'), false);
assert.equal(
  canSendOfferPush({ frequency: 'up_to_2', offersSentThisWeek: 2, memberHadVisitReminderToday: false }),
  false,
);
assert.equal(
  canSendOfferPush({ frequency: 'up_to_2', offersSentThisWeek: 0, memberHadVisitReminderToday: true }),
  false,
);
assert.equal(
  buildWaterReminderTimes({
    now: new Date('2026-10-16T09:00:00'),
    intervalHours: 2,
    wakeTime: '08:00',
    sleepTime: '22:00',
    goalReached: true,
  }).length,
  0,
);
assert.ok(
  buildWaterReminderTimes({
    now: new Date('2026-10-16T09:00:00'),
    intervalHours: 2,
    wakeTime: '08:00',
    sleepTime: '22:00',
    goalReached: false,
    horizonHours: 8,
  }).length > 0,
);

console.log('notification rules smoke tests passed');
