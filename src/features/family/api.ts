import {
  cancelTransferInvite,
  claimTransfer,
  createFamilyMember,
  createTransferInvite,
  getFamily,
  getFamilyMember,
  getTransferByToken,
  mockOcrEmiratesId,
  removeFamilyMember,
  updateFamilyMember,
} from '@/features/family/fixtures';
import type {
  FamilyMember,
  FamilyPayload,
  MemberInput,
  MemberRelation,
  OcrIdResult,
  TransferClaimBody,
  TransferClaimResult,
  TransferRequest,
} from '@/features/family/types';
import { DEFAULT_TIER_THRESHOLDS } from '@/features/profile/types';
import { ApiError, apiRequest } from '@/lib/api-client';
import { isApiConfigured } from '@/lib/api-config';
import { useAuthStore } from '@/stores/auth-store';

type CmsFamilyMember = {
  id: string;
  firstName: string;
  lastName: string;
  relationship: string;
  phone?: string | null;
  dateOfBirth?: string;
  gender?: string;
  qrCodeData?: string;
};

function mapRelation(value: string): MemberRelation {
  const v = value.toLowerCase();
  if (v.includes('spouse') || v.includes('wife') || v.includes('husband')) return 'spouse';
  if (v.includes('son')) return 'son';
  if (v.includes('daughter')) return 'daughter';
  if (v.includes('parent') || v.includes('mother') || v.includes('father')) return 'parent';
  if (v.includes('sibling') || v.includes('brother') || v.includes('sister')) return 'sibling';
  if (v === 'self') return 'self';
  return 'other';
}

function mapCmsMember(row: CmsFamilyMember, accountId: string): FamilyMember {
  return {
    id: row.id,
    accountId,
    relation: mapRelation(row.relationship),
    fullName: `${row.firstName} ${row.lastName}`.trim(),
    firstName: row.firstName,
    nationalId: '',
    dob: row.dateOfBirth ? String(row.dateOfBirth).slice(0, 10) : '2000-01-01',
    gender: (row.gender as FamilyMember['gender']) || 'unspecified',
    phone: row.phone ?? undefined,
    allergies: [],
    memberNo: row.qrCodeData?.slice(0, 8) ?? row.id.slice(0, 8),
    points: 0,
    tier: 'bronze',
    visitCount: 0,
    createdAt: new Date().toISOString(),
    inviteStatus: 'none',
  };
}

function mapSelfMember(accountId: string): FamilyMember | null {
  const patient = useAuthStore.getState().patient;
  if (!patient) return null;
  const first = patient.nameEnglish.trim().split(/\s+/)[0] || patient.nameEnglish;
  return {
    id: patient.id,
    accountId,
    relation: 'self',
    fullName: patient.nameEnglish,
    firstName: first,
    nationalId: '',
    dob: '1990-01-01',
    gender: 'unspecified',
    phone: patient.phoneNumber,
    allergies: [],
    memberNo: patient.id.slice(0, 8).toUpperCase(),
    points: patient.points,
    tier:
      patient.points >= DEFAULT_TIER_THRESHOLDS.platinum
        ? 'platinum'
        : patient.points >= DEFAULT_TIER_THRESHOLDS.gold
          ? 'gold'
          : patient.points >= DEFAULT_TIER_THRESHOLDS.silver
            ? 'silver'
            : 'bronze',
    visitCount: 0,
    createdAt: new Date().toISOString(),
    inviteStatus: 'none',
  };
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: parts[0] };
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
}

async function loadCmsFamily(): Promise<FamilyPayload> {
  const patient = useAuthStore.getState().patient;
  const accountId = patient?.id ?? 'account';
  const data = await apiRequest<{ familyMembers: CmsFamilyMember[] }>('/mobile/family-members');
  const self = mapSelfMember(accountId);
  const others = (data.familyMembers ?? []).map((m) => mapCmsMember(m, accountId));
  const members = self ? [self, ...others] : others;
  return {
    accountId,
    members,
    totalPoints: members.reduce((sum, m) => sum + m.points, 0),
    totalVisits: members.reduce((sum, m) => sum + m.visitCount, 0),
  };
}

export async function fetchFamily(): Promise<FamilyPayload> {
  if (!isApiConfigured()) return getFamily();
  return loadCmsFamily();
}

export async function fetchFamilyMember(id: string): Promise<FamilyMember> {
  if (!isApiConfigured()) {
    const local = getFamilyMember(id);
    if (!local) throw new Error('MEMBER_NOT_FOUND');
    return local;
  }
  const family = await loadCmsFamily();
  const member = family.members.find((m) => m.id === id);
  if (!member) throw new Error('MEMBER_NOT_FOUND');
  return member;
}

export async function postFamilyMember(input: MemberInput): Promise<FamilyMember> {
  if (!isApiConfigured()) return createFamilyMember(input);

  const { firstName, lastName } = splitName(input.fullName);
  try {
    const data = await apiRequest<{ familyMember: CmsFamilyMember }>('/mobile/family-members', {
      method: 'POST',
      body: {
        firstName,
        lastName,
        relationship: input.relation,
        phone: input.phone,
        dateOfBirth: input.dob,
        gender: input.gender === 'unspecified' ? 'other' : input.gender,
      },
    });
    const patient = useAuthStore.getState().patient;
    return mapCmsMember(data.familyMember, patient?.id ?? 'account');
  } catch (error) {
    if (error instanceof ApiError && error.code === 'NATIONAL_ID_TAKEN') throw error;
    throw error;
  }
}

export async function patchFamilyMember(
  id: string,
  input: Partial<MemberInput>,
): Promise<FamilyMember> {
  if (!isApiConfigured()) return updateFamilyMember(id, input);

  const patient = useAuthStore.getState().patient;
  if (patient && id === patient.id) {
    throw new ApiError('Edit your profile from the Profile screen', 400);
  }

  const body: Record<string, unknown> = {};
  if (input.fullName) {
    const { firstName, lastName } = splitName(input.fullName);
    body.firstName = firstName;
    body.lastName = lastName;
  }
  if (input.relation) body.relationship = input.relation;
  if (input.phone !== undefined) body.phone = input.phone;
  if (input.dob) body.dateOfBirth = input.dob;
  if (input.gender) body.gender = input.gender === 'unspecified' ? 'other' : input.gender;

  const data = await apiRequest<{ familyMember: CmsFamilyMember }>(`/mobile/family-members/${id}`, {
    method: 'PUT',
    body,
  });
  return mapCmsMember(data.familyMember, patient?.id ?? 'account');
}

export async function deleteFamilyMember(id: string): Promise<FamilyPayload> {
  if (!isApiConfigured()) return removeFamilyMember(id);
  await apiRequest<null>(`/mobile/family-members/${id}`, { method: 'DELETE' });
  return loadCmsFamily();
}

export async function postTransferInvite(memberId: string): Promise<TransferRequest> {
  if (!isApiConfigured()) return createTransferInvite(memberId);
  throw new ApiError('Transfer invite is not available on CMS yet', 501);
}

export async function postTransferInviteCancel(memberId: string): Promise<FamilyMember> {
  if (!isApiConfigured()) return cancelTransferInvite(memberId);
  throw new ApiError('Transfer invite is not available on CMS yet', 501);
}

export async function fetchTransferByToken(token: string): Promise<TransferRequest | null> {
  if (!isApiConfigured()) return getTransferByToken(token);
  return null;
}

export async function postTransferClaim(body: TransferClaimBody): Promise<TransferClaimResult> {
  if (!isApiConfigured()) return claimTransfer(body);
  throw new ApiError('Transfer claim is not available on CMS yet', 501);
}

export async function postEmiratesIdOcr(_imageUri: string): Promise<OcrIdResult> {
  if (!isApiConfigured()) return mockOcrEmiratesId();
  return mockOcrEmiratesId();
}
