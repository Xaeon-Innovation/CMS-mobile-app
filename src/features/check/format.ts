import type { CheckCopy } from '@/features/check/copy';
import type { Urgency } from '@/features/check/types';
import { colors } from '@/theme/tokens';

export function urgencyLabel(urgency: Urgency, text: CheckCopy): string {
  switch (urgency) {
    case 'low':
      return text.urgencyLow;
    case 'medium':
      return text.urgencyMedium;
    case 'high':
      return text.urgencyHigh;
    case 'emergency':
      return text.urgencyEmergency;
  }
}

export function urgencySegments(urgency: Urgency): number {
  switch (urgency) {
    case 'low':
      return 1;
    case 'medium':
      return 2;
    case 'high':
      return 3;
    case 'emergency':
      return 4;
  }
}

export function urgencyColor(urgency: Urgency): string {
  switch (urgency) {
    case 'low':
      return colors.gold;
    case 'medium':
      return colors.gold;
    case 'high':
      return colors.heart;
    case 'emergency':
      return '#C0453A';
  }
}

export function formatAssessmentDate(iso: string, locale: 'en' | 'ar'): string {
  const date = new Date(iso);
  return date.toLocaleDateString(locale === 'ar' ? 'ar-AE' : 'en-AE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function litersShort(mlShort: number): string {
  const liters = mlShort / 1000;
  return `${liters.toFixed(1).replace(/\.0$/, '')} L`;
}
