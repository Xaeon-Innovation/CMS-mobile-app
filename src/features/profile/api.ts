import {
  getProfile,
  mintQrToken,
  updateProfileInfo,
} from '@/features/profile/fixtures';
import {
  DEFAULT_TIER_THRESHOLDS,
  type ProfileInfo,
  type ProfileMember,
  type ProfilePayload,
  type QrTokenPayload,
} from '@/features/profile/types';
import { apiRequest } from '@/lib/api-client';
import { isApiConfigured } from '@/lib/api-config';
import { useAuthStore } from '@/stores/auth-store';

type CmsPatientProfile = {
  id: string;
  nameEnglish: string;
  nameArabic: string;
  phoneNumber: string;
  points: number;
  profileImageUrl: string | null;
  nationalId?: string;
  dob?: string | null;
  gender?: string | null;
  qrCodeData?: string;
};

function mapSelf(patient: CmsPatientProfile): ProfileMember {
  const first = patient.nameEnglish.trim().split(/\s+/)[0] || patient.nameEnglish;
  return {
    id: patient.id,
    firstName: first,
    name: patient.nameEnglish,
    relation: 'you',
    isYou: true,
    membershipNo: (patient.qrCodeData || patient.id).slice(0, 10).toUpperCase(),
    memberSinceYear: new Date().getFullYear(),
    lifetimePoints: patient.points,
    visitCount: 0,
    bloodType: '—',
    insuranceProvider: '—',
    insurancePlan: '—',
  };
}

async function loadCmsProfile(): Promise<ProfilePayload> {
  const me = await apiRequest<{ patient: CmsPatientProfile }>('/mobile/patient/me');
  const patient = me.patient;
  const familyData = await apiRequest<{
    familyMembers: Array<{
      id: string;
      firstName: string;
      lastName: string;
      relationship: string;
    }>;
  }>('/mobile/family-members');

  const self = mapSelf(patient);
  const family: ProfileMember[] = (familyData.familyMembers ?? []).map((m) => ({
    id: m.id,
    firstName: m.firstName,
    name: `${m.firstName} ${m.lastName}`.trim(),
    relation: 'other',
    isYou: false,
    membershipNo: m.id.slice(0, 8).toUpperCase(),
    memberSinceYear: new Date().getFullYear(),
    lifetimePoints: 0,
    visitCount: 0,
    bloodType: '—',
    insuranceProvider: '—',
    insurancePlan: '—',
  }));

  const info: ProfileInfo = {
    emiratesId: patient.nationalId ?? '',
    phone: patient.phoneNumber,
    dateOfBirth: patient.dob ? String(patient.dob).slice(0, 10) : '',
    gender:
      patient.gender === 'male' || patient.gender === 'female' || patient.gender === 'other'
        ? patient.gender
        : 'unspecified',
    bloodType: '',
    allergies: '',
    insuranceProvider: '',
    insurancePlan: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    address: '',
    preferredLanguage: 'en',
  };

  return {
    member: self,
    family: [self, ...family],
    info,
    tierThresholds: DEFAULT_TIER_THRESHOLDS,
  };
}

export async function fetchProfile(): Promise<ProfilePayload> {
  if (!isApiConfigured()) return getProfile();
  return loadCmsProfile();
}

export async function patchProfileInfo(partial: Partial<ProfileInfo>): Promise<ProfilePayload> {
  if (!isApiConfigured()) return updateProfileInfo(partial);
  // CMS mobile profile update is not exposed yet — return current profile with local overlay.
  const current = await loadCmsProfile();
  return {
    ...current,
    info: { ...current.info, ...partial },
  };
}

export async function fetchQrToken(memberId: string): Promise<QrTokenPayload> {
  if (!isApiConfigured()) return mintQrToken(memberId);

  const patient = useAuthStore.getState().patient;
  if (patient && memberId === patient.id) {
    const data = await apiRequest<{ qrCodeData: string }>('/mobile/patient/qr-code');
    const expiresAt = new Date(Date.now() + 60_000).toISOString();
    return {
      token: data.qrCodeData,
      expiresAt,
      ttlSeconds: 60,
    };
  }

  // Family member QR from list payload
  const family = await apiRequest<{
    familyMembers: Array<{ id: string; qrCodeData?: string }>;
  }>('/mobile/family-members');
  const member = family.familyMembers?.find((m) => m.id === memberId);
  if (!member?.qrCodeData) {
    throw new Error('QR code not available');
  }
  return {
    token: member.qrCodeData,
    expiresAt: new Date(Date.now() + 60_000).toISOString(),
    ttlSeconds: 60,
  };
}
