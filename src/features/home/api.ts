import { homeFixture, offersFixture } from '@/features/home/fixtures';
import type { HomePayload, Offer, TrackerSetting } from '@/features/home/types';
import { enabledSuggestedForHome } from '@/features/trackers/fixtures';

const base = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');

async function getJson<T>(path: string, fallback: T): Promise<T> {
  if (!base) return fallback;
  const response = await fetch(`${base}${path}`);
  if (!response.ok) {
    throw new Error(`Could not load ${path}`);
  }
  return (await response.json()) as T;
}

function withSuggestedTrackers(payload: HomePayload): HomePayload {
  const suggested = enabledSuggestedForHome(payload.member.id);
  const extras: TrackerSetting[] = suggested.map((item, index) => ({
    id: item.id,
    visible: true,
    order: 10 + index,
    current: item.id === 'mood' ? 4 : item.id === 'bloodSugar' ? 98 : 1,
    goal: item.id === 'mood' ? 5 : item.id === 'bloodSugar' ? 140 : 1,
    extra:
      item.id === 'medication'
        ? `${item.medicationName ?? 'Medication'} · ${item.dose ?? ''}`.trim()
        : item.id === 'bloodSugar'
          ? 'mg/dL'
          : 'check-in',
  }));
  const withoutSuggested = payload.trackers.filter(
    (tracker) => tracker.id !== 'medication' && tracker.id !== 'bloodSugar' && tracker.id !== 'mood',
  );
  return { ...payload, trackers: [...withoutSuggested, ...extras] };
}

export function fetchHome() {
  if (!base) return Promise.resolve(withSuggestedTrackers(homeFixture));
  return getJson<HomePayload>('/home', homeFixture).then(withSuggestedTrackers);
}

export function fetchOffers() {
  return getJson<Offer[]>('/offers?active=true', offersFixture);
}
