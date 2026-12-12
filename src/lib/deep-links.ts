import { router, type Href } from 'expo-router';
import * as Linking from 'expo-linking';

/**
 * Handles mobadra://offer/{id}, mobadra://visit/{id}, mobadra://claim?token=
 * and Expo-router path forms of the same.
 */
export function parseMobadraUrl(url: string): Href | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    const normalized = Linking.parse(url);
    if (!normalized.path && !normalized.queryParams) return null;
    return hrefFromParts(normalized.path ?? '', normalized.queryParams as Record<string, string> | null);
  }

  const host = parsed.hostname || '';
  // Strip Expo Go's `/--/` prefix when present (exp://127.0.0.1:8081/--/offer/abc)
  const rawPath = parsed.pathname.replace(/^\/--+/, '/');
  const pathParts = rawPath.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  const isHttp = parsed.protocol === 'http:' || parsed.protocol === 'https:';
  // mobadra://offer/abc → hostname=offer, path=/abc
  // Only treat host as a route segment for custom schemes — never for http(s)
  // (otherwise http://localhost:8081/ becomes /localhost → Unmatched Route).
  const segments =
    !isHttp && host && host !== 'mobadra' && !host.includes('.')
      ? [host, ...pathParts]
      : pathParts;

  const query: Record<string, string> = {};
  parsed.searchParams.forEach((value, key) => {
    query[key] = value;
  });

  return hrefFromParts(segments.join('/'), query);
}

function hrefFromParts(path: string, query: Record<string, string> | null | undefined): Href | null {
  const clean = path.replace(/^\/+|\/+$/g, '');
  const [head, id] = clean.split('/');
  const params = query ?? {};

  if (head === 'offer' && (id || params.id)) {
    return { pathname: '/offer/[id]', params: { id: id || params.id } };
  }
  if (head === 'visit' && (id || params.id)) {
    return { pathname: '/visit/[id]', params: { id: id || params.id } };
  }
  if (head === 'claim') {
    const token = params.token ?? id;
    if (!token) return { pathname: '/claim' };
    return { pathname: '/claim', params: { token } };
  }
  if (head === 'offers' || clean === '(tabs)/offers') {
    if (params.offerId || params.id) {
      return { pathname: '/offer/[id]', params: { id: params.offerId || params.id } };
    }
    return '/(tabs)/offers';
  }
  if (head === 'book' && id) {
    return { pathname: '/book/[step]', params: { step: id, ...params } };
  }
  if (head === 'trackers') return '/trackers';
  if (head === 'family') {
    if (id) return { pathname: '/family/[id]', params: { id } };
    return '/family';
  }
  if (head === 'card') return '/card';
  if (head === 'profile' || clean === '(tabs)/profile') return '/(tabs)/profile';
  if (head === 'notifications') return '/notifications';
  if (head === 'ai' || clean === '(tabs)/ai' || clean === '(tabs)/check') return '/(tabs)/check';
  if (!clean) return null;
  return `/${clean}` as Href;
}

export function openDeepLink(url: string) {
  const href = parseMobadraUrl(url);
  if (!href) return false;
  try {
    router.push(href);
    return true;
  } catch {
    router.push('/notifications');
    return false;
  }
}
