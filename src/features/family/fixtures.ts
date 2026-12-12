import { tierForPoints } from '@/features/profile/format';
import { DEFAULT_TIER_THRESHOLDS } from '@/features/profile/types';

import type {
  FamilyMember,
  FamilyPayload,
  MemberInput,
  OcrIdResult,
  TransferClaimBody,
  TransferClaimResult,
  TransferRequest,
} from '@/features/family/types';

const ACCOUNT_ID = 'account-layla';

function memberNo(seq: number) {
  return `CM-24817-${String(seq).padStart(2, '0')}`;
}

function buildMember(
  partial: Omit<FamilyMember, 'tier' | 'firstName'> & { firstName?: string },
): FamilyMember {
  const firstName =
    partial.firstName ?? (partial.fullName.trim().split(/\s+/)[0] || 'Member');
  return {
    ...partial,
    firstName,
    tier: tierForPoints(partial.points, DEFAULT_TIER_THRESHOLDS),
  };
}

const seed: FamilyMember[] = [
  buildMember({
    id: 'member-layla',
    accountId: ACCOUNT_ID,
    relation: 'self',
    fullName: 'Layla Hassan',
    nationalId: '784-1990-1234567-1',
    dob: '1990-04-12',
    gender: 'female',
    phone: '+971501234567',
    bloodType: 'O+',
    allergies: ['Penicillin'],
    insurance: 'Daman · Enhanced',
    photoUrl: null,
    memberNo: memberNo(1),
    points: 1240,
    visitCount: 18,
    createdAt: '2026-01-08T10:00:00.000Z',
    inviteStatus: 'none',
    nextVisitAt: '2026-10-22T09:30:00.000Z',
    upcomingVisitLabel: 'Dermatology · Oct 22',
  }),
  buildMember({
    id: 'member-sara',
    accountId: ACCOUNT_ID,
    relation: 'daughter',
    fullName: 'Sara Hassan',
    nationalId: '784-2012-7654321-2',
    dob: '2012-09-03',
    gender: 'female',
    phone: undefined,
    bloodType: 'A+',
    allergies: [],
    insurance: 'Daman · Basic',
    photoUrl: null,
    memberNo: memberNo(2),
    points: 320,
    visitCount: 4,
    createdAt: '2026-02-14T10:00:00.000Z',
    inviteStatus: 'none',
    nextVisitAt: '2026-10-28T11:00:00.000Z',
    upcomingVisitLabel: 'Pediatrics · Oct 28',
  }),
  buildMember({
    id: 'member-omar',
    accountId: ACCOUNT_ID,
    relation: 'spouse',
    fullName: 'Omar Hassan',
    nationalId: '784-1988-9988776-3',
    dob: '1988-11-21',
    gender: 'male',
    phone: '+971555551234',
    bloodType: 'B+',
    allergies: ['Peanuts'],
    insurance: 'AXA · Gold',
    photoUrl: null,
    memberNo: memberNo(3),
    points: 890,
    visitCount: 9,
    createdAt: '2026-01-08T10:00:00.000Z',
    inviteStatus: 'none',
    nextVisitAt: null,
    upcomingVisitLabel: null,
  }),
];

let liveMembers: FamilyMember[] = structuredClone(seed);
let transferRequests: TransferRequest[] = [];
let knownNationalIds = new Set(liveMembers.map((m) => m.nationalId.replace(/\D/g, '')));

function snapshot(): FamilyPayload {
  return {
    accountId: ACCOUNT_ID,
    members: liveMembers,
    totalPoints: liveMembers.reduce((sum, m) => sum + m.points, 0),
    totalVisits: liveMembers.reduce((sum, m) => sum + m.visitCount, 0),
  };
}

export function getFamily(): FamilyPayload {
  return snapshot();
}

export function getFamilyMember(id: string): FamilyMember | null {
  return liveMembers.find((m) => m.id === id) ?? null;
}

export function createFamilyMember(input: MemberInput): FamilyMember {
  const digits = input.nationalId.replace(/\D/g, '');
  if (digits && knownNationalIds.has(digits)) {
    throw new Error('NATIONAL_ID_TAKEN');
  }
  const seq = liveMembers.length + 1;
  const member = buildMember({
    id: `member-${Date.now()}`,
    accountId: ACCOUNT_ID,
    relation: input.relation,
    fullName: input.fullName.trim(),
    nationalId: input.nationalId.trim(),
    dob: input.dob,
    gender: input.gender,
    phone: input.phone?.trim() || undefined,
    bloodType: input.bloodType?.trim() || undefined,
    allergies: input.allergies ?? [],
    insurance: input.insurance?.trim() || undefined,
    photoUrl: input.photoUrl ?? null,
    memberNo: memberNo(seq),
    points: 0,
    visitCount: 0,
    createdAt: new Date().toISOString(),
    inviteStatus: 'none',
    nextVisitAt: null,
    upcomingVisitLabel: null,
  });
  if (digits) knownNationalIds.add(digits);
  liveMembers = [...liveMembers, member];
  return member;
}

export function updateFamilyMember(id: string, input: Partial<MemberInput>): FamilyMember {
  const index = liveMembers.findIndex((m) => m.id === id);
  if (index < 0) throw new Error('MEMBER_NOT_FOUND');
  const current = liveMembers[index];
  if (input.nationalId) {
    const digits = input.nationalId.replace(/\D/g, '');
    const currentDigits = current.nationalId.replace(/\D/g, '');
    if (digits && digits !== currentDigits && knownNationalIds.has(digits)) {
      throw new Error('NATIONAL_ID_TAKEN');
    }
    if (digits && digits !== currentDigits) {
      knownNationalIds.delete(currentDigits);
      knownNationalIds.add(digits);
    }
  }
  const next = buildMember({
    ...current,
    ...input,
    fullName: input.fullName?.trim() ?? current.fullName,
    nationalId: input.nationalId?.trim() ?? current.nationalId,
    phone: input.phone !== undefined ? input.phone.trim() || undefined : current.phone,
    bloodType: input.bloodType !== undefined ? input.bloodType.trim() || undefined : current.bloodType,
    allergies: input.allergies ?? current.allergies,
    insurance: input.insurance !== undefined ? input.insurance.trim() || undefined : current.insurance,
    photoUrl: input.photoUrl !== undefined ? input.photoUrl : current.photoUrl,
    relation: input.relation ?? current.relation,
  });
  liveMembers = liveMembers.map((m, i) => (i === index ? next : m));
  return next;
}

export function removeFamilyMember(id: string): FamilyPayload {
  const member = liveMembers.find((m) => m.id === id);
  if (!member) throw new Error('MEMBER_NOT_FOUND');
  if (member.relation === 'self') throw new Error('CANNOT_REMOVE_OWNER');
  knownNationalIds.delete(member.nationalId.replace(/\D/g, ''));
  transferRequests = transferRequests.filter((r) => r.memberId !== id);
  liveMembers = liveMembers.filter((m) => m.id !== id);
  return snapshot();
}

export function createTransferInvite(memberId: string): TransferRequest {
  const member = liveMembers.find((m) => m.id === memberId);
  if (!member) throw new Error('MEMBER_NOT_FOUND');
  if (!member.phone) throw new Error('PHONE_REQUIRED');
  // Cancel any prior pending invite for this member.
  transferRequests = transferRequests.map((r) =>
    r.memberId === memberId && r.status === 'pending' ? { ...r, status: 'cancelled' } : r,
  );
  const token = `xfer.${memberId}.${Math.random().toString(36).slice(2, 10)}`;
  const request: TransferRequest = {
    id: `tr-${Date.now()}`,
    memberId,
    phone: member.phone,
    token,
    expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
  };
  transferRequests = [...transferRequests, request];
  liveMembers = liveMembers.map((m) =>
    m.id === memberId
      ? { ...m, inviteStatus: 'pending', transferRequestId: request.id }
      : m,
  );
  return request;
}

export function cancelTransferInvite(memberId: string): FamilyMember {
  transferRequests = transferRequests.map((r) =>
    r.memberId === memberId && r.status === 'pending' ? { ...r, status: 'cancelled' } : r,
  );
  liveMembers = liveMembers.map((m) =>
    m.id === memberId ? { ...m, inviteStatus: 'none', transferRequestId: null } : m,
  );
  const member = liveMembers.find((m) => m.id === memberId);
  if (!member) throw new Error('MEMBER_NOT_FOUND');
  return member;
}

export function getTransferByToken(token: string): TransferRequest | null {
  const request = transferRequests.find((r) => r.token === token);
  if (!request) return null;
  if (request.status === 'pending' && new Date(request.expiresAt).getTime() < Date.now()) {
    request.status = 'expired';
    liveMembers = liveMembers.map((m) =>
      m.id === request.memberId ? { ...m, inviteStatus: 'none', transferRequestId: null } : m,
    );
  }
  return request;
}

/**
 * Simulates the server ONE-transaction claim:
 * create Account + User → reassign member.accountId → relation=self →
 * keep memberNo/points/visits/trackers → audit → mark request completed.
 */
export function claimTransfer(body: TransferClaimBody): TransferClaimResult {
  const request = getTransferByToken(body.token);
  if (!request || request.status !== 'pending') throw new Error('INVITE_INVALID');
  if (!body.otp.trim() || body.otp.trim().length < 4) throw new Error('OTP_INVALID');
  if (!body.password || body.password.length < 8) throw new Error('PASSWORD_WEAK');

  const member = liveMembers.find((m) => m.id === request.memberId);
  if (!member) throw new Error('MEMBER_NOT_FOUND');

  // One DB transaction on the server: new Account+User, reassign member,
  // relation=self, keep memberNo/points/visits/trackers, audit, complete invite.
  const newAccountId = `account-${Date.now()}`;
  knownNationalIds.delete(member.nationalId.replace(/\D/g, ''));
  liveMembers = liveMembers.filter((m) => m.id !== request.memberId);
  request.status = 'completed';

  return {
    accountId: newAccountId,
    memberId: request.memberId,
    status: 'completed',
  };
}

/** Demo OCR — real flow uploads the ID image to POST /ocr/emirates-id. */
export function mockOcrEmiratesId(): OcrIdResult {
  return {
    fullName: 'Nour Al Mazrouei',
    nationalId: '784-2005-1122334-5',
    dob: '2005-06-18',
    gender: 'female',
  };
}
