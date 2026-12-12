import {
  getAssessmentHistory,
  saveAssessmentHistory,
  streamFixtureAssess,
} from '@/features/check/fixtures';
import type {
  AssessPayload,
  AssessStreamEvent,
  AssessmentHistoryItem,
} from '@/features/check/types';

const base = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');

async function* parseNdjsonStream(response: Response): AsyncGenerator<AssessStreamEvent> {
  const reader = response.body?.getReader();
  if (!reader) return;
  const decoder = new TextDecoder();
  let buffer = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      yield JSON.parse(trimmed) as AssessStreamEvent;
    }
  }
  if (buffer.trim()) {
    yield JSON.parse(buffer.trim()) as AssessStreamEvent;
  }
}

export async function* streamAssess(payload: AssessPayload): AsyncGenerator<AssessStreamEvent> {
  if (base) {
    try {
      const response = await fetch(`${base}/ai/assess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
        body: JSON.stringify(payload),
      });
      if (response.ok && response.body) {
        yield* parseNdjsonStream(response);
        return;
      }
    } catch {
      // Fall through to fixtures when the API is unreachable.
    }
  }
  yield* streamFixtureAssess(payload);
}

export async function fetchAssessmentHistory(memberId?: string): Promise<AssessmentHistoryItem[]> {
  if (base) {
    try {
      const path = memberId
        ? `/ai/assessments?memberId=${encodeURIComponent(memberId)}`
        : '/ai/assessments';
      const response = await fetch(`${base}${path}`);
      if (response.ok) return (await response.json()) as AssessmentHistoryItem[];
    } catch {
      // fixtures
    }
  }
  return getAssessmentHistory(memberId);
}

export async function persistAssessment(
  item: Omit<AssessmentHistoryItem, 'id' | 'createdAt'>,
): Promise<AssessmentHistoryItem> {
  if (base) {
    try {
      const response = await fetch(`${base}/ai/assessments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (response.ok) return (await response.json()) as AssessmentHistoryItem;
    } catch {
      // fixtures
    }
  }
  return saveAssessmentHistory(item);
}
