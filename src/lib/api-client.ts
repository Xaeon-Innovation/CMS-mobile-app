import { getApiBaseUrl } from '@/lib/api-config';

export type CmsEnvelope<T> = {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
};

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

type TokenGetter = () => string | null;
type TokenSetter = (access: string, refresh: string) => void;
type LogoutFn = () => void;

let getAccessToken: TokenGetter = () => null;
let getRefreshToken: TokenGetter = () => null;
let setTokens: TokenSetter = () => undefined;
let onAuthFailure: LogoutFn = () => undefined;

let refreshPromise: Promise<boolean> | null = null;

export function bindAuthHandlers(handlers: {
  getAccessToken: TokenGetter;
  getRefreshToken: TokenGetter;
  setTokens: TokenSetter;
  onAuthFailure: LogoutFn;
}) {
  getAccessToken = handlers.getAccessToken;
  getRefreshToken = handlers.getRefreshToken;
  setTokens = handlers.setTokens;
  onAuthFailure = handlers.onAuthFailure;
}

async function refreshAccessToken(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const base = getApiBaseUrl();
    const refresh = getRefreshToken();
    if (!base || !refresh) return false;

    try {
      const subject = getSubjectFromRefreshHint();
      const path =
        subject === 'employee' ? '/auth/refresh-token' : '/mobile/patient/refresh-token';
      const response = await fetch(`${base}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: refresh }),
      });
      if (!response.ok) return false;
      const json = (await response.json()) as CmsEnvelope<{
        accessToken: string;
        refreshToken: string;
      }>;
      const access = json.data?.accessToken;
      const nextRefresh = json.data?.refreshToken;
      if (!access || !nextRefresh) return false;
      setTokens(access, nextRefresh);
      return true;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/** Subject hint from auth store — set via bindAuthHandlers consumers. */
let subjectHint: 'patient' | 'employee' = 'patient';

export function setAuthSubjectHint(subject: 'patient' | 'employee') {
  subjectHint = subject;
}

function getSubjectFromRefreshHint() {
  return subjectHint;
}

export type RequestOptions = {
  method?: string;
  body?: unknown;
  auth?: boolean;
  headers?: Record<string, string>;
  /** Skip 401→refresh retry (used during refresh itself). */
  skipRefresh?: boolean;
};

async function parseJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const base = getApiBaseUrl();
  if (!base) {
    throw new ApiError('API is not configured. Set EXPO_PUBLIC_API_URL.', 0);
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers ?? {}),
  };

  if (options.auth !== false) {
    const token = getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      method: options.method ?? (options.body != null ? 'POST' : 'GET'),
      headers,
      body: options.body == null ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(
      `Cannot reach CMS at ${base}. Start the backend or update EXPO_PUBLIC_API_URL.`,
      0,
    );
  }

  if (response.status === 401 && options.auth !== false && !options.skipRefresh) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return apiRequest<T>(path, { ...options, skipRefresh: true });
    }
    onAuthFailure();
    throw new ApiError('Session expired', 401);
  }

  const json = (await parseJson(response)) as CmsEnvelope<T> | T | null;

  if (!response.ok) {
    const envelope = json as CmsEnvelope<T> | null;
    const message =
      envelope?.message ||
      envelope?.error ||
      (typeof json === 'object' && json && 'message' in json
        ? String((json as { message?: string }).message)
        : null) ||
      `Request failed (${response.status})`;
    throw new ApiError(message, response.status, (envelope as { code?: string } | null)?.code);
  }

  if (json && typeof json === 'object' && 'success' in json && 'data' in json) {
    return (json as CmsEnvelope<T>).data as T;
  }

  return json as T;
}

/** Like apiRequest but returns null when API is not configured (fixtures mode). */
export async function apiRequestOrNull<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T | null> {
  if (!getApiBaseUrl()) return null;
  return apiRequest<T>(path, options);
}
