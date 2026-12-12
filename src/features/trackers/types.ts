export type TrackerMember = {
  id: string;
  firstName: string;
  name: string;
  relation: 'you' | 'daughter' | 'son' | 'partner' | 'parent';
  isOwner: boolean;
  heightCm: number;
};

export type SuggestedTrackerId = 'medication' | 'bloodSugar' | 'mood';

export type SuggestedTracker = {
  id: SuggestedTrackerId;
  enabled: boolean;
  medicationName?: string;
  dose?: string;
  times?: string[];
};

export type HydrationData = {
  ml: number;
  goalMl: number;
  nextReminder: string;
  reminderIntervalHours: number;
};

export type WalkingData = {
  steps: number;
  goal: number;
  weekSteps: number[];
};

export type SleepData = {
  minutes: number;
  goalMinutes: number;
};

export type HeartData = {
  bpm: number;
};

export type BloodPressureData = {
  systolic: number;
  diastolic: number;
} | null;

export type WeightData = {
  kg: number | null;
  heightCm: number;
  bmi: number | null;
};

export type TrackersDayPayload = {
  memberId: string;
  date: string;
  hydration: HydrationData;
  walking: WalkingData;
  sleep: SleepData;
  heart: HeartData;
  bloodPressure: BloodPressureData;
  weight: WeightData;
  suggested: SuggestedTracker[];
};

export type TrackersBootstrap = {
  members: TrackerMember[];
  selectedMemberId: string;
  day: TrackersDayPayload;
};

export type TrackerEntryType =
  | 'water'
  | 'bloodPressure'
  | 'weight'
  | 'bloodSugar'
  | 'mood'
  | 'medication'
  | 'settings';

export type TrackerEntryBody = {
  memberId: string;
  date: string;
  amountMl?: number;
  systolic?: number;
  diastolic?: number;
  weightKg?: number;
  value?: number;
  tag?: string;
  goalMl?: number;
  reminderIntervalHours?: number;
  suggestedId?: SuggestedTrackerId;
  enabled?: boolean;
  medicationName?: string;
  dose?: string;
  times?: string[];
};
