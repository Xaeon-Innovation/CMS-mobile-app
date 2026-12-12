import { calcBmi, parseDateKey, toDateKey, weekStartingSaturday } from '@/features/trackers/format';
import type {
  SuggestedTracker,
  TrackerEntryBody,
  TrackerMember,
  TrackersBootstrap,
  TrackersDayPayload,
} from '@/features/trackers/types';

export const trackerMembers: TrackerMember[] = [
  {
    id: 'member-layla',
    firstName: 'Layla',
    name: 'Layla Hassan',
    relation: 'you',
    isOwner: true,
    heightCm: 165,
  },
  {
    id: 'member-sara',
    firstName: 'Sara',
    name: 'Sara Hassan',
    relation: 'daughter',
    isOwner: false,
    heightCm: 142,
  },
];

const suggestedDefaults: SuggestedTracker[] = [
  {
    id: 'medication',
    enabled: false,
    medicationName: 'Vitamin D',
    dose: '1000 IU',
    times: ['09:00', '21:00'],
  },
  { id: 'bloodSugar', enabled: false },
  { id: 'mood', enabled: false },
];

type MutableDay = TrackersDayPayload;

const dayCache = new Map<string, MutableDay>();
const suggestedByMember = new Map<string, SuggestedTracker[]>([
  ['member-layla', structuredClone(suggestedDefaults)],
  ['member-sara', structuredClone(suggestedDefaults)],
]);

function hash(input: string) {
  let value = 0;
  for (let index = 0; index < input.length; index += 1) {
    value = (value * 31 + input.charCodeAt(index)) >>> 0;
  }
  return value;
}

function keyFor(memberId: string, date: string) {
  return `${memberId}:${date}`;
}

function buildDay(memberId: string, date: string): MutableDay {
  const member = trackerMembers.find((item) => item.id === memberId) ?? trackerMembers[0];
  const seed = hash(`${memberId}:${date}`);
  const todayKey = toDateKey(new Date());
  const isToday = date === todayKey;
  const waterBase = memberId === 'member-layla' ? (isToday ? 1500 : 900 + (seed % 900)) : 700 + (seed % 700);
  const stepsBase = memberId === 'member-layla' ? (isToday ? 6240 : 3200 + (seed % 4800)) : 2800 + (seed % 3500);
  const week = weekStartingSaturday(parseDateKey(date)).map((day, index) => {
    if (toDateKey(day) === date) return stepsBase;
    return 2500 + ((seed + index * 97) % 5000);
  });
  const weightKg = memberId === 'member-layla' ? 62.5 + ((seed % 20) - 10) / 10 : 38 + ((seed % 16) - 8) / 10;

  return {
    memberId,
    date,
    hydration: {
      ml: waterBase,
      goalMl: 2500,
      nextReminder: '11:00',
      reminderIntervalHours: 2,
    },
    walking: {
      steps: stepsBase,
      goal: 8000,
      weekSteps: week,
    },
    sleep: {
      minutes: memberId === 'member-layla' && isToday ? 430 : 360 + (seed % 120),
      goalMinutes: 480,
    },
    heart: {
      bpm: memberId === 'member-layla' && isToday ? 72 : 64 + (seed % 24),
    },
    bloodPressure:
      memberId === 'member-layla'
        ? { systolic: 118 + (seed % 8), diastolic: 74 + (seed % 6) }
        : null,
    weight: {
      kg: Math.round(weightKg * 10) / 10,
      heightCm: member.heightCm,
      bmi: calcBmi(weightKg, member.heightCm),
    },
    suggested: structuredClone(suggestedByMember.get(memberId) ?? suggestedDefaults),
  };
}

export function getTrackersDay(memberId: string, date: string): TrackersDayPayload {
  const key = keyFor(memberId, date);
  const existing = dayCache.get(key);
  if (existing) {
    return {
      ...existing,
      suggested: structuredClone(suggestedByMember.get(memberId) ?? suggestedDefaults),
    };
  }
  const created = buildDay(memberId, date);
  dayCache.set(key, created);
  return {
    ...created,
    suggested: structuredClone(suggestedByMember.get(memberId) ?? suggestedDefaults),
  };
}

export function getTrackersBootstrap(memberId?: string, date?: string): TrackersBootstrap {
  const selectedMemberId = memberId ?? trackerMembers[0].id;
  const selectedDate = date ?? toDateKey(new Date());
  return {
    members: trackerMembers,
    selectedMemberId,
    day: getTrackersDay(selectedMemberId, selectedDate),
  };
}

export function applyTrackerEntry(type: string, body: TrackerEntryBody): TrackersDayPayload {
  const day = getTrackersDay(body.memberId, body.date);
  const key = keyFor(body.memberId, body.date);
  const mutable = dayCache.get(key) ?? { ...day };
  dayCache.set(key, mutable);

  if (type === 'water' && body.amountMl != null) {
    mutable.hydration = {
      ...mutable.hydration,
      ml: Math.max(0, mutable.hydration.ml + body.amountMl),
    };
  }

  if (type === 'bloodPressure' && body.systolic != null && body.diastolic != null) {
    mutable.bloodPressure = { systolic: body.systolic, diastolic: body.diastolic };
  }

  if (type === 'weight' && body.weightKg != null) {
    const member = trackerMembers.find((item) => item.id === body.memberId) ?? trackerMembers[0];
    mutable.weight = {
      kg: body.weightKg,
      heightCm: member.heightCm,
      bmi: calcBmi(body.weightKg, member.heightCm),
    };
  }

  if (type === 'settings') {
    if (body.goalMl != null || body.reminderIntervalHours != null) {
      mutable.hydration = {
        ...mutable.hydration,
        goalMl: body.goalMl ?? mutable.hydration.goalMl,
        reminderIntervalHours: body.reminderIntervalHours ?? mutable.hydration.reminderIntervalHours,
        nextReminder: body.reminderIntervalHours
          ? nextReminderLabel(body.reminderIntervalHours)
          : mutable.hydration.nextReminder,
      };
      // Sync goal across cached days for this member
      for (const [cacheKey, cached] of dayCache.entries()) {
        if (!cacheKey.startsWith(`${body.memberId}:`)) continue;
        cached.hydration.goalMl = mutable.hydration.goalMl;
        cached.hydration.reminderIntervalHours = mutable.hydration.reminderIntervalHours;
      }
    }
    if (body.suggestedId != null && body.enabled != null) {
      const list = suggestedByMember.get(body.memberId) ?? structuredClone(suggestedDefaults);
      const next = list.map((item) =>
        item.id === body.suggestedId
          ? {
              ...item,
              enabled: body.enabled!,
              medicationName: body.medicationName ?? item.medicationName,
              dose: body.dose ?? item.dose,
              times: body.times ?? item.times,
            }
          : item,
      );
      suggestedByMember.set(body.memberId, next);
    }
  }

  return getTrackersDay(body.memberId, body.date);
}

function nextReminderLabel(intervalHours: number) {
  const date = new Date();
  date.setHours(date.getHours() + intervalHours, 0, 0, 0);
  const hours = `${date.getHours()}`.padStart(2, '0');
  const minutes = `${date.getMinutes()}`.padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function enabledSuggestedForHome(memberId = 'member-layla') {
  return (suggestedByMember.get(memberId) ?? suggestedDefaults).filter((item) => item.enabled);
}
