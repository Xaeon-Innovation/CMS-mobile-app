import type { Visit, VisitMember, VisitRelation, VisitStatus } from '@/features/visits/types';

type CmsAppointment = {
  id: string;
  scheduledDate: string;
  status: string;
  speciality?: string | null;
  notes?: string | null;
  isMobileBooking?: boolean;
  hospitalPending?: boolean;
  hospital?: { id: string; name: string } | null;
  appointmentSpecialities?: Array<{
    id: string;
    scheduledTime?: string;
    speciality?: { id: string; name: string } | null;
    doctor?: { id: string; name: string } | null;
  }>;
  familyMemberId?: string | null;
};

function mapStatus(status: string, scheduledDate: string): VisitStatus {
  const s = status.toLowerCase();
  if (s === 'cancelled' || s === 'canceled') return 'cancelled';
  if (s === 'no_show') return 'no_show';
  if (s === 'completed') return 'completed';
  if (new Date(scheduledDate).getTime() < Date.now() - 60_000) return 'completed';
  return 'upcoming';
}

export function mapCmsAppointmentToVisit(
  apt: CmsAppointment,
  patient: { id: string; name: string },
): Visit {
  const firstSpec = apt.appointmentSpecialities?.[0];
  const specialtyName = firstSpec?.speciality?.name || apt.speciality || 'Appointment';
  const specialtyId = firstSpec?.speciality?.id || 'unknown';
  const doctor = firstSpec?.doctor?.name || 'To be assigned';
  const dateTime = firstSpec?.scheduledTime || apt.scheduledDate;

  return {
    id: apt.id,
    dateTime,
    status: mapStatus(apt.status, dateTime),
    specialty: specialtyName,
    specialtyId,
    hospital: {
      id: apt.hospital?.id ?? 'pending',
      name: apt.hospitalPending ? 'Hospital pending' : apt.hospital?.name || 'Hospital pending',
    },
    doctor,
    patient: {
      id: apt.familyMemberId || patient.id,
      name: patient.name,
      relation: apt.familyMemberId ? 'other' : 'you',
    },
    offerId: null,
    pointsEarned: null,
    ticketCode: `MB-${apt.id.slice(0, 5).toUpperCase()}`,
  };
}

export function visitMembersFromPatient(
  patient: { id: string; nameEnglish: string },
  family: Array<{ id: string; firstName: string; lastName: string; relationship: string }>,
): VisitMember[] {
  const self: VisitMember = {
    id: patient.id,
    firstName: patient.nameEnglish.split(/\s+/)[0] || patient.nameEnglish,
    name: patient.nameEnglish,
    relation: 'you',
    isYou: true,
  };

  const others: VisitMember[] = family.map((m) => ({
    id: m.id,
    firstName: m.firstName,
    name: `${m.firstName} ${m.lastName}`.trim(),
    relation: mapRelation(m.relationship),
    isYou: false,
  }));

  return [self, ...others];
}

function mapRelation(value: string): VisitRelation {
  const v = value.toLowerCase();
  if (v.includes('daughter')) return 'daughter';
  if (v.includes('son')) return 'son';
  if (v.includes('spouse') || v.includes('wife') || v.includes('husband')) return 'spouse';
  if (v.includes('parent') || v.includes('mother') || v.includes('father')) return 'parent';
  if (v.includes('sibling') || v.includes('brother') || v.includes('sister')) return 'sibling';
  if (v.includes('partner')) return 'partner';
  return 'other';
}
