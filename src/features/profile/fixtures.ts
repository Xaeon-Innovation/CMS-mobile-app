import type { VisitRelation } from '@/features/visits/types';

import { getFamily } from '@/features/family/fixtures';
import { toProfileMember } from '@/features/family/format';
import {
  DEFAULT_TIER_THRESHOLDS,
  type ProfileMember,
  type ProfilePayload,
  type QrTokenPayload,
} from '@/features/profile/types';

export const profileFixture: ProfilePayload = {
  member: {
    id: 'member-layla',
    firstName: 'Layla',
    name: 'Layla Hassan',
    relation: 'you',
    isYou: true,
    membershipNo: 'CM-24817-01',
    memberSinceYear: 2026,
    lifetimePoints: 1240,
    visitCount: 18,
    bloodType: 'O+',
    insuranceProvider: 'Daman',
    insurancePlan: 'Enhanced',
  },
  family: [
    {
      id: 'member-sara',
      firstName: 'Sara',
      name: 'Sara Hassan',
      relation: 'daughter',
      isYou: false,
      membershipNo: 'CM-24817-02',
      memberSinceYear: 2026,
      lifetimePoints: 320,
      visitCount: 4,
      bloodType: 'A+',
      insuranceProvider: 'Daman',
      insurancePlan: 'Basic',
    },
    {
      id: 'member-omar',
      firstName: 'Omar',
      name: 'Omar Hassan',
      relation: 'partner',
      isYou: false,
      membershipNo: 'CM-24817-03',
      memberSinceYear: 2026,
      lifetimePoints: 890,
      visitCount: 9,
      bloodType: 'B+',
      insuranceProvider: 'AXA',
      insurancePlan: 'Gold',
    },
  ],
  info: {
    emiratesId: '784-1990-1234567-1',
    phone: '+971501234567',
    dateOfBirth: '1990-04-12',
    gender: 'female',
    bloodType: 'O+',
    allergies: 'Penicillin',
    insuranceProvider: 'Daman',
    insurancePlan: 'Enhanced',
    emergencyContactName: 'Omar Hassan',
    emergencyContactPhone: '+971555551234',
    address: 'Marina Gate 2, Dubai Marina',
    preferredLanguage: 'en',
  },
  tierThresholds: { ...DEFAULT_TIER_THRESHOLDS },
};

let liveProfile: ProfilePayload = structuredClone(profileFixture);

/** Prefer live family fixture so Profile strip stays in sync with /family. */
export function getProfile(): ProfilePayload {
  const family = getFamily();
  const mapped = family.members.map(toProfileMember);
  const self = mapped.find((m) => m.isYou) ?? liveProfile.member;
  const others = mapped.filter((m) => !m.isYou);
  return {
    ...liveProfile,
    member: self,
    family: others,
  };
}

export function updateProfileInfo(partial: Partial<ProfilePayload['info']>): ProfilePayload {
  liveProfile = {
    ...liveProfile,
    info: { ...liveProfile.info, ...partial },
  };
  return getProfile();
}

export function getMemberById(id: string): ProfileMember | null {
  if (liveProfile.member.id === id) return liveProfile.member;
  return liveProfile.family.find((member) => member.id === id) ?? null;
}

export function allProfileMembers(): ProfileMember[] {
  return [liveProfile.member, ...liveProfile.family];
}

export function addProfileFamilyMember(input: {
  name: string;
  relation: Exclude<VisitRelation, 'you'>;
}): ProfileMember {
  const firstName = input.name.trim().split(/\s+/)[0] || 'Member';
  const seq = liveProfile.family.length + 20;
  const member: ProfileMember = {
    id: `member-profile-${Date.now()}`,
    firstName,
    name: input.name.trim(),
    relation: input.relation,
    isYou: false,
    membershipNo: `CM-248${seq}`,
    memberSinceYear: new Date().getFullYear(),
    lifetimePoints: 0,
    visitCount: 0,
    bloodType: '—',
    insuranceProvider: liveProfile.info.insuranceProvider,
    insurancePlan: liveProfile.info.insurancePlan,
  };
  liveProfile = { ...liveProfile, family: [...liveProfile.family, member] };
  return member;
}

/** Demo signed token — never encodes raw PII. Real API returns JWT/HMAC. */
export function mintQrToken(memberId: string): QrTokenPayload {
  const ttlSeconds = 60;
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000).toISOString();
  const nonce = Math.random().toString(36).slice(2, 10);
  const token = `mbdr.${memberId}.${nonce}.${Date.now()}.sig`;
  return { token, expiresAt, ttlSeconds };
}
