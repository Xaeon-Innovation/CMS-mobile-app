import type { VisitRelation } from '@/features/visits/types';

export type MembershipTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export type TierThresholds = Record<MembershipTier, number>;

export type ProfileGender = 'female' | 'male' | 'other' | 'unspecified';

export type PreferredLanguage = 'en' | 'ar';

export type ProfileMember = {
  id: string;
  firstName: string;
  name: string;
  relation: VisitRelation;
  isYou: boolean;
  membershipNo: string;
  memberSinceYear: number;
  lifetimePoints: number;
  visitCount: number;
  bloodType: string;
  insuranceProvider: string;
  insurancePlan: string;
};

export type ProfileInfo = {
  emiratesId: string;
  phone: string;
  dateOfBirth: string;
  gender: ProfileGender;
  bloodType: string;
  allergies: string;
  insuranceProvider: string;
  insurancePlan: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  address: string;
  preferredLanguage: PreferredLanguage;
};

export type ProfilePayload = {
  member: ProfileMember;
  family: ProfileMember[];
  info: ProfileInfo;
  tierThresholds: TierThresholds;
};

export type QrTokenPayload = {
  token: string;
  expiresAt: string;
  ttlSeconds: number;
};

export type EditableInfoField =
  | 'emiratesId'
  | 'phone'
  | 'dateOfBirth'
  | 'gender'
  | 'bloodType'
  | 'allergies'
  | 'insurance'
  | 'emergencyContact'
  | 'address'
  | 'preferredLanguage';

export const DEFAULT_TIER_THRESHOLDS: TierThresholds = {
  bronze: 0,
  silver: 1000,
  gold: 1500,
  platinum: 3000,
};
