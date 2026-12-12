import {
  applyTrackerEntry,
  getTrackersBootstrap,
  getTrackersDay,
} from '@/features/trackers/fixtures';
import { toDateKey } from '@/features/trackers/format';
import type { TrackerEntryBody, TrackersBootstrap, TrackersDayPayload } from '@/features/trackers/types';

const base = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');

async function requestJson<T>(path: string, init?: RequestInit): Promise<T | null> {
  if (!base) return null;
  const response = await fetch(`${base}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return (await response.json()) as T;
}

export async function fetchTrackersBootstrap(memberId?: string, date?: string): Promise<TrackersBootstrap> {
  const params = new URLSearchParams();
  if (memberId) params.set('memberId', memberId);
  if (date) params.set('date', date);
  const query = params.toString();
  const remote = await requestJson<TrackersBootstrap>(`/trackers${query ? `?${query}` : ''}`);
  if (remote) return remote;
  return getTrackersBootstrap(memberId, date ?? toDateKey(new Date()));
}

export async function fetchTrackersDay(memberId: string, date: string): Promise<TrackersDayPayload> {
  const params = new URLSearchParams({ memberId, date });
  const remote = await requestJson<TrackersDayPayload>(`/trackers/day?${params.toString()}`);
  if (remote) return remote;
  return getTrackersDay(memberId, date);
}

export async function postTrackerEntry(type: string, body: TrackerEntryBody): Promise<TrackersDayPayload> {
  const remote = await requestJson<TrackersDayPayload>(`/trackers/${type}/entries`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (remote) return remote;
  return applyTrackerEntry(type, body);
}
