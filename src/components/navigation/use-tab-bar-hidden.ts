import { useSegments } from 'expo-router';

import { useChromeStore } from '@/stores/chrome-store';

const HIDDEN_SEGMENTS = new Set(['booking', 'book', 'form', 'forms', 'card', 'visit']);

export function useTabBarHidden() {
  const segments = useSegments();
  const forced = useChromeStore((state) => state.tabBarHidden);
  return forced || segments.some((segment) => HIDDEN_SEGMENTS.has(segment));
}
