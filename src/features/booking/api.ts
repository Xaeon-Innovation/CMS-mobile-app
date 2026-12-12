import {
  createVisitFromBooking,
  getAvailability,
  getBookingMembers,
  getHospitalsForSpecialty,
  lookupSalesCode,
  bookingSpecialties,
} from '@/features/booking/fixtures';
import {
  buildOpenAvailability,
  mapCmsHospital,
  mapCmsSpeciality,
  mapFamilyAsBookingMember,
  mapPatientAsBookingMember,
  parseSlotId,
} from '@/features/booking/cms-mappers';
import type {
  AvailabilityPayload,
  BookingHospital,
  BookingMember,
  BookingSpecialty,
  CreateVisitBody,
  CreateVisitResult,
  SalesCodeResult,
} from '@/features/booking/types';
import { ApiError, apiRequest } from '@/lib/api-client';
import { isApiConfigured } from '@/lib/api-config';
import { useAuthStore } from '@/stores/auth-store';

export async function fetchSpecialties(): Promise<BookingSpecialty[]> {
  if (!isApiConfigured()) return bookingSpecialties;
  const data = await apiRequest<{ specialities: Array<{ id: string; name: string; nameArabic?: string }> }>(
    '/mobile/appointments/specialities',
  );
  return (data.specialities ?? []).map(mapCmsSpeciality);
}

export async function fetchHospitals(specialtyId: string): Promise<BookingHospital[]> {
  if (!isApiConfigured()) return getHospitalsForSpecialty(specialtyId);
  const data = await apiRequest<{ hospitals: Array<{ id: string; name: string; address?: string }> }>(
    '/mobile/appointments/hospitals',
  );
  return (data.hospitals ?? []).map((row, index) => mapCmsHospital(row, [specialtyId], index));
}

export async function fetchAvailability(params: {
  hospitalId: string;
  specialtyId: string;
  from: string;
  to: string;
}): Promise<AvailabilityPayload> {
  if (!isApiConfigured()) {
    return getAvailability(params.hospitalId, params.specialtyId, params.from, params.to);
  }
  return buildOpenAvailability(params.from, params.to);
}

export async function fetchSalesCode(code: string): Promise<SalesCodeResult | null> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  if (!isApiConfigured()) return lookupSalesCode(normalized);
  // CMS stores referral codes on the booking notes — accept any non-empty code.
  return { code: normalized, salespersonName: 'Sales referral' };
}

export async function fetchBookingMembers(): Promise<BookingMember[]> {
  if (!isApiConfigured()) return getBookingMembers();

  const patient = useAuthStore.getState().patient;
  const family = await apiRequest<{
    familyMembers: Array<{
      id: string;
      firstName: string;
      lastName: string;
      relationship: string;
      phone?: string | null;
    }>;
  }>('/mobile/family-members');

  const self = patient
    ? mapPatientAsBookingMember(patient)
    : null;

  const members = (family.familyMembers ?? []).map(mapFamilyAsBookingMember);
  return self ? [self, ...members] : members;
}

export async function postVisit(body: CreateVisitBody): Promise<CreateVisitResult> {
  if (!isApiConfigured()) {
    return createVisitFromBooking(body);
  }

  const { date, time } = parseSlotId(body.slotId);
  const patientId = useAuthStore.getState().patient?.id;
  const isSelf = Boolean(patientId && body.patientId === patientId);

  try {
    const data = await apiRequest<{
      appointment: {
        id: string;
        scheduledDate: string;
        speciality: string;
        status: string;
        hospitalPending?: boolean;
        hospital?: { id: string; name: string };
      };
    }>('/mobile/appointments', {
      method: 'POST',
      body: {
        specialityId: body.specialtyId,
        hospitalId: body.hospitalId || undefined,
        preferredDate: date,
        preferredTime: time,
        familyMemberId: isSelf ? undefined : body.patientId,
        salesReferralCode: body.salesCode,
        notes: body.notes,
      },
    });

    const apt = data.appointment;
    const members = await fetchBookingMembers();
    const member =
      members.find((m) => m.id === body.patientId) ??
      members.find((m) => m.isYou) ??
      mapPatientAsBookingMember({
        id: body.patientId,
        nameEnglish: 'Patient',
      });

    return {
      id: apt.id,
      ticketCode: `MB-${apt.id.slice(0, 5).toUpperCase()}`,
      dateTime: apt.scheduledDate,
      specialty: apt.speciality,
      specialtyId: body.specialtyId,
      hospital: apt.hospital ?? { id: body.hospitalId, name: 'Pending assignment' },
      patient: { id: member.id, name: member.name, relation: member.relation },
      offerId: body.offerId ?? null,
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      const conflict = new Error('Slot taken') as Error & { status: number };
      conflict.status = 409;
      throw conflict;
    }
    throw error;
  }
}
