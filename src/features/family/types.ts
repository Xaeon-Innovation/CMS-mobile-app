import type { MembershipTier, ProfileGender } from '@/features/profile/types';

/** Canonical member relation — visits still accept legacy `you` / `partner`. */
export type MemberRelation =
  | 'self'
  | 'spouse'
  | 'son'
  | 'daughter'
  | 'parent'
  | 'sibling'
  | 'other';

export type TransferInviteStatus = 'pending' | 'completed' | 'cancelled' | 'expired';

export type FamilyMember = {
  id: string;
  accountId: string;
  relation: MemberRelation;
  fullName: string;
  firstName: string;
  nationalId: string;
  dob: string;
  gender: ProfileGender;
  phone?: string;
  bloodType?: string;
  allergies: string[];
  insurance?: string;
  photoUrl?: string | null;
  memberNo: string;
  points: number;
  tier: MembershipTier;
  visitCount: number;
  createdAt: string;
  /** Invite to move onto their own account */
  inviteStatus?: 'none' | 'pending';
  transferRequestId?: string | null;
  nextVisitAt?: string | null;
  upcomingVisitLabel?: string | null;
};

export type FamilyPayload = {
  accountId: string;
  members: FamilyMember[];
  totalPoints: number;
  totalVisits: number;
};

export type MemberInput = {
  relation: Exclude<MemberRelation, 'self'>;
  fullName: string;
  nationalId: string;
  dob: string;
  gender: ProfileGender;
  phone?: string;
  bloodType?: string;
  allergies?: string[];
  insurance?: string;
  photoUrl?: string | null;
};

export type TransferRequest = {
  id: string;
  memberId: string;
  phone: string;
  token: string;
  expiresAt: string;
  status: TransferInviteStatus;
};

export type TransferClaimBody = {
  token: string;
  otp: string;
  password: string;
};

export type TransferClaimResult = {
  accountId: string;
  memberId: string;
  status: 'completed';
};

export type OcrIdResult = {
  fullName?: string;
  nationalId?: string;
  dob?: string;
  gender?: ProfileGender;
};

/** Configurable rule for “Move to own account”. */
export const TRANSFER_MIN_AGE = 16;
