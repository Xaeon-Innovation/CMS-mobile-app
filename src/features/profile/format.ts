import type { Locale } from '@/stores/locale-store';

import type { ProfileCopy } from '@/features/profile/copy';
import type {
  MembershipTier,
  ProfileGender,
  ProfileInfo,
  ProfileMember,
  TierThresholds,
} from '@/features/profile/types';
import { DEFAULT_TIER_THRESHOLDS } from '@/features/profile/types';

export function localeTag(locale: Locale) {
  return locale === 'ar' ? 'ar' : 'en';
}

export function tierForPoints(points: number, thresholds: TierThresholds = DEFAULT_TIER_THRESHOLDS): MembershipTier {
  if (points >= thresholds.platinum) return 'platinum';
  if (points >= thresholds.gold) return 'gold';
  if (points >= thresholds.silver) return 'silver';
  return 'bronze';
}

export function tierLabel(tier: MembershipTier, text: ProfileCopy) {
  return text.tierMember(text.tiers[tier]);
}

export function formatPoints(value: number, locale: Locale) {
  return new Intl.NumberFormat(localeTag(locale)).format(value);
}

export function maskEmiratesId(value: string) {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 5) return '••••';
  return `•••• •••• ${digits.slice(-4)}`;
}

export function maskPhone(value: string) {
  const trimmed = value.trim();
  if (trimmed.length < 4) return '••••';
  return `•••• ${trimmed.slice(-4)}`;
}

export function formatDateOfBirth(iso: string, locale: Locale) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat(localeTag(locale), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso));
}

export function genderLabel(gender: ProfileGender, text: ProfileCopy) {
  return text.genders[gender];
}

export function membershipMeta(member: ProfileMember, text: ProfileCopy) {
  return text.memberMeta(member.membershipNo, member.memberSinceYear);
}

export function bloodAllergiesLine(info: ProfileInfo, text: ProfileCopy) {
  const allergies = info.allergies.trim() || text.none;
  return `${info.bloodType} · ${allergies}`;
}

export function insuranceLine(info: ProfileInfo) {
  return `${info.insuranceProvider} · ${info.insurancePlan}`;
}

export function emergencyLine(info: ProfileInfo) {
  return `${info.emergencyContactName} · ${info.emergencyContactPhone}`;
}

export function dobGenderLine(info: ProfileInfo, locale: Locale, text: ProfileCopy) {
  return `${formatDateOfBirth(info.dateOfBirth, locale)} · ${genderLabel(info.gender, text)}`;
}

export const cardGradients = {
  self: ['#4A6F52', '#2A4232'] as const,
  family: ['#9C7650', '#6C5034'] as const,
};
