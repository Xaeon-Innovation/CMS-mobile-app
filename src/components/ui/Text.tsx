import type { ReactNode } from 'react';
import { Platform, Text as RNText, type StyleProp, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { useLocaleStore, type Locale } from '@/stores/locale-store';
import { fontFamily } from '@/theme/fonts';
import { colors, typography } from '@/theme/tokens';

export type TextVariant =
  | 'display'
  | 'hero'
  | 'numeralSm'
  | 'numeral'
  | 'numeralLg'
  | 'title'
  | 'body'
  | 'bodySm'
  | 'label'
  | 'labelSm'
  | 'button';

export type TextTone = 'ink' | 'muted' | 'faint' | 'primary' | 'deep' | 'white' | 'gold' | 'heart';

type Weight = 'regular' | 'medium' | 'semibold';
type Role = 'display' | 'sans';

const size: Record<TextVariant, number> = {
  display: typography.display,
  hero: typography.hero,
  numeralSm: typography.numeralSm,
  numeral: typography.numeral,
  numeralLg: typography.numeralLg,
  title: typography.title,
  body: typography.body,
  bodySm: typography.bodySm,
  label: typography.label,
  labelSm: typography.labelSm,
  button: typography.button,
};

const lineHeight: Record<TextVariant, number> = {
  display: 36,
  hero: 36,
  numeralSm: 32,
  numeral: 40,
  numeralLg: 42,
  title: 22,
  body: 22,
  bodySm: 20,
  label: 18,
  labelSm: 16,
  button: 20,
};

const weight: Record<TextVariant, Weight> = {
  display: 'regular',
  hero: 'regular',
  numeralSm: 'regular',
  numeral: 'regular',
  numeralLg: 'regular',
  title: 'semibold',
  body: 'regular',
  bodySm: 'regular',
  label: 'medium',
  labelSm: 'medium',
  button: 'semibold',
};

const role: Record<TextVariant, Role> = {
  display: 'display',
  hero: 'display',
  numeralSm: 'display',
  numeral: 'display',
  numeralLg: 'display',
  title: 'sans',
  body: 'sans',
  bodySm: 'sans',
  label: 'sans',
  labelSm: 'sans',
  button: 'sans',
};

const toneColor: Record<TextTone, string> = {
  ink: colors.ink,
  muted: colors.muted,
  faint: colors.faint,
  primary: colors.primary,
  deep: colors.deep,
  white: colors.white,
  gold: colors.gold,
  heart: colors.heart,
};

const ARABIC_SCRIPT = /[\u0600-\u06FF]/;

function containsArabic(children: ReactNode): boolean {
  if (typeof children === 'string' || typeof children === 'number') {
    return ARABIC_SCRIPT.test(String(children));
  }
  if (Array.isArray(children)) return children.some(containsArabic);
  return false;
}

function familyFor(locale: Locale, variant: TextVariant, arabicText: boolean) {
  const textWeight = weight[variant];
  const useArabic = locale === 'ar' || arabicText;
  const arabic =
    textWeight === 'semibold'
      ? fontFamily.arabicSemibold
      : textWeight === 'medium'
        ? fontFamily.arabicMedium
        : fontFamily.arabic;
  const latin =
    role[variant] === 'display' && !useArabic
      ? fontFamily.display
      : textWeight === 'semibold'
        ? fontFamily.sansSemibold
        : textWeight === 'medium'
          ? fontFamily.sansMedium
          : fontFamily.sans;
  const primary = useArabic ? arabic : latin;
  const fallback = useArabic ? latin : arabic;
  return Platform.OS === 'web' ? `${primary}, ${fallback}` : primary;
}

type TextProps = RNTextProps & {
  variant?: TextVariant;
  tone?: TextTone;
  style?: StyleProp<TextStyle>;
};

/** Caps Dynamic Type so layouts remain readable without clipping up to ~130%. */
export const MAX_FONT_SIZE_MULTIPLIER = 1.3;

export function Text({
  variant = 'body',
  tone = 'ink',
  style,
  children,
  maxFontSizeMultiplier = MAX_FONT_SIZE_MULTIPLIER,
  ...rest
}: TextProps) {
  const locale = useLocaleStore((state) => state.locale);

  return (
    <RNText
      {...rest}
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[
        {
          fontFamily: familyFor(locale, variant, containsArabic(children)),
          fontSize: size[variant],
          lineHeight: lineHeight[variant],
          color: toneColor[tone],
          // ink (#1E2922) on cream (#F7F5EF) and muted (#6A766D) on cream meet ≥ 4.5:1
        },
        style,
      ]}
    >
      {children}
    </RNText>
  );
}
