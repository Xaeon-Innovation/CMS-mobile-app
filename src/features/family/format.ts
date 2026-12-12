import type { Locale } from '@/stores/locale-store';

import type { FamilyCopy } from '@/features/family/copy';
import type { FamilyMember, MemberRelation } from '@/features/family/types';
import { TRANSFER_MIN_AGE } from '@/features/family/types';
import { formatPoints, localeTag, maskPhone } from '@/features/profile/format';
import type { ProfileMember } from '@/features/profile/types';
import type { VisitRelation } from '@/features/visits/types';

export function ageFromDob(dob: string, now = new Date()): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  let age = now.getFullYear() - birth.getFullYear();
  const month = now.getMonth() - birth.getMonth();
  if (month < 0 || (month === 0 && now.getDate() < birth.getDate())) age -= 1;
  return Math.max(0, age);
}

export function canTransferMember(member: FamilyMember, minAge = TRANSFER_MIN_AGE) {
  if (member.relation === 'self') return false;
  const age = ageFromDob(member.dob);
  if (age == null || age < minAge) return false;
  return Boolean(member.phone?.trim());
}

export function relationLabel(relation: MemberRelation, text: FamilyCopy) {
  return text.relations[relation];
}

export function memberSubtitle(member: FamilyMember, text: FamilyCopy) {
  if (member.relation === 'self') return text.accountOwner;
  const age = ageFromDob(member.dob);
  const relation = relationLabel(member.relation, text);
  if (age == null) return relation;
  return text.relationAge(relation, age);
}

export function allergiesLine(allergies: string[], text: FamilyCopy) {
  if (!allergies.length) return text.none;
  return allergies.join(', ');
}

export function formatDob(iso: string, locale: Locale) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat(localeTag(locale), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso));
}

export function maskedPhoneForInvite(phone: string | undefined) {
  if (!phone) return '••••';
  return maskPhone(phone);
}

export function pointsLabel(points: number, locale: Locale) {
  return `${formatPoints(points, locale)} pts`;
}

/** Map family relations onto visit/booking relation enum. */
export function toVisitRelation(relation: MemberRelation): VisitRelation {
  if (relation === 'self') return 'you';
  return relation;
}

export function fromVisitRelation(relation: VisitRelation): MemberRelation {
  if (relation === 'you') return 'self';
  if (relation === 'partner') return 'spouse';
  return relation as MemberRelation;
}

/** Adapt family member → profile membership card model. */
export function toProfileMember(member: FamilyMember): ProfileMember {
  const insurance = member.insurance?.split('·').map((s) => s.trim()) ?? [];
  return {
    id: member.id,
    firstName: member.firstName,
    name: member.fullName,
    relation: toVisitRelation(member.relation),
    isYou: member.relation === 'self',
    membershipNo: member.memberNo,
    memberSinceYear: new Date(member.createdAt).getFullYear(),
    lifetimePoints: member.points,
    visitCount: member.visitCount,
    bloodType: member.bloodType ?? '—',
    insuranceProvider: insurance[0] ?? '—',
    insurancePlan: insurance[1] ?? '',
  };
}
