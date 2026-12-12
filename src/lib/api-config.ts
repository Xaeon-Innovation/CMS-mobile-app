/**
 * CMS Backend base. Prefer full origin; `/api/v1` is appended if missing.
 * Example: https://api.example.com  or  http://localhost:8000/api/v1
 */
export function getApiBaseUrl(): string | null {
  const raw = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (!raw) return null;
  const stripped = raw.replace(/\/$/, '');
  if (stripped.endsWith('/api/v1')) return stripped;
  return `${stripped}/api/v1`;
}

export function isApiConfigured(): boolean {
  return Boolean(getApiBaseUrl());
}
