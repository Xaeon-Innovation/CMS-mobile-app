import type { ViewStyle } from 'react-native';

export const colors = {
  deep: '#2E4A36',
  primary: '#4A6F52',
  primarySoft: '#E4ECE1',
  primaryTint: '#CFDCCB',
  cream: '#F7F5EF',
  surface: '#FFFFFF',
  surface2: '#F1F3EC',
  ink: '#1E2922',
  muted: '#6A766D',
  faint: '#9AA59D',
  line: '#E3E7DE',
  gold: '#B8915A',
  goldSoft: '#F4EBDD',
  water: '#6E98A3',
  waterSoft: '#E3EEF0',
  sleep: '#8682A8',
  sleepSoft: '#ECEBF4',
  heart: '#C0705F',
  heartSoft: '#F6E7E2',
  scrim: 'rgba(20,30,24,0.38)',
  white: '#FFFFFF',
  glass: 'rgba(255,255,255,0.22)',
  glassLine: 'rgba(255,255,255,0.45)',
} as const;

export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  screen: 18,
  section: 22,
} as const;

export const radius = {
  pill: 999,
  input: 16,
  card: 24,
  hero: 28,
  sheet: 30,
  tab: 28,
} as const;

export const typography = {
  display: 28,
  hero: 28,
  numeralSm: 26,
  numeral: 32,
  numeralLg: 34,
  title: 16,
  body: 15,
  bodySm: 14,
  label: 13,
  labelSm: 12,
  button: 15,
} as const;

export const shadow = {
  card: {
    boxShadow: '0 1px 2px rgba(30,41,34,0.04), 0 8px 24px rgba(30,41,34,0.06)',
  },
  glow: {
    boxShadow: '0 8px 20px rgba(74,111,82,0.28)',
  },
  icon: {
    boxShadow: '0 1px 2px rgba(30,41,34,0.04), 0 6px 16px rgba(30,41,34,0.08)',
  },
  tab: {
    boxShadow: '0 1px 2px rgba(30,41,34,0.04), 0 10px 28px rgba(30,41,34,0.10)',
  },
} as const satisfies Record<string, ViewStyle>;

export const layout = {
  tabBarHeight: 70,
  tabBarInset: 14,
  tabBarBottom: 16,
  tabBarRaise: 28,
  tabClearance: 120,
  buttonHeight: 52,
  inputHeight: 52,
  iconButton: 44,
  touch: 44,
  centerButton: 56,
  centerRing: 5,
} as const;

export const tokens = {
  colors,
  spacing,
  radius,
  typography,
  shadow,
  layout,
} as const;
