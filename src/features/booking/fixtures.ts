import type { Visit } from '@/features/visits/types';
import { appendVisit, getAllVisits, getVisitById, getVisitMembers } from '@/features/visits/fixtures';

import {
  CONFLICT_SLOT_ID,
  type AvailabilityDay,
  type AvailabilityPayload,
  type BookingHospital,
  type BookingMember,
  type BookingSpecialty,
  type CreateVisitBody,
  type CreateVisitResult,
  type SalesCodeResult,
} from '@/features/booking/types';

export const bookingSpecialties: BookingSpecialty[] = [
  { id: 'derm', label: 'Dermatology', iconKey: 'derm' },
  { id: 'lab', label: 'Lab', iconKey: 'lab' },
  { id: 'peds', label: 'Pediatrics', iconKey: 'peds' },
  { id: 'cardio', label: 'Cardiology', iconKey: 'cardio' },
  { id: 'physio', label: 'Physio', iconKey: 'physio' },
  { id: 'dental', label: 'Dental', iconKey: 'dental' },
  { id: 'eye', label: 'Ophthalmology', iconKey: 'eye' },
  { id: 'gp', label: 'GP', iconKey: 'gp' },
  { id: 'obgyn', label: 'OB-GYN', iconKey: 'obgyn' },
  { id: 'nutrition', label: 'Nutrition', iconKey: 'nutrition' },
  { id: 'ortho', label: 'Orthopedics', iconKey: 'ortho' },
  { id: 'ent', label: 'ENT', iconKey: 'ent' },
  { id: 'neuro', label: 'Neurology', iconKey: 'neuro' },
  { id: 'psych', label: 'Mental health', iconKey: 'psych' },
  { id: 'urology', label: 'Urology', iconKey: 'urology' },
  { id: 'gastro', label: 'Gastro', iconKey: 'gastro' },
  { id: 'endo', label: 'Endocrine', iconKey: 'endo' },
  { id: 'checkups', label: 'Check-ups', iconKey: 'checkups' },
];

export const bookingHospitals: BookingHospital[] = [
  {
    id: 'hosp-cmc',
    name: 'Clemenceau Medical Center',
    area: 'Beirut',
    distanceKm: 2.4,
    rating: 4.8,
    monogramColor: '#4A6F52',
    specialtyIds: ['derm', 'eye', 'gp', 'cardio', 'nutrition', 'checkups', 'lab', 'ent', 'neuro'],
    latitude: 33.896,
    longitude: 35.482,
  },
  {
    id: 'hosp-medcare',
    name: 'Medcare Hospital',
    area: 'Dubai Marina',
    distanceKm: 5.1,
    rating: 4.6,
    monogramColor: '#6E98A3',
    specialtyIds: ['cardio', 'lab', 'gp', 'obgyn', 'endo', 'checkups', 'urology', 'gastro', 'psych'],
    latitude: 25.112,
    longitude: 55.192,
  },
  {
    id: 'hosp-zahra',
    name: 'Al Zahra Hospital',
    area: 'Sharjah',
    distanceKm: 8.7,
    rating: 4.5,
    monogramColor: '#B8915A',
    specialtyIds: ['peds', 'physio', 'dental', 'derm', 'ortho', 'ent', 'checkups', 'nutrition'],
    latitude: 25.346,
    longitude: 55.403,
  },
  {
    id: 'hosp-aster',
    name: 'Aster Clinic',
    area: 'JLT',
    distanceKm: 3.2,
    rating: 4.4,
    monogramColor: '#C0705F',
    specialtyIds: ['gp', 'derm', 'dental', 'eye', 'lab', 'nutrition', 'checkups', 'peds'],
    latitude: 25.069,
    longitude: 55.141,
  },
  {
    id: 'hosp-saudi',
    name: 'Saudi German Hospital',
    area: 'Al Barsha',
    distanceKm: 6.8,
    rating: 4.7,
    monogramColor: '#8682A8',
    specialtyIds: ['cardio', 'ortho', 'neuro', 'urology', 'gastro', 'endo', 'obgyn', 'physio'],
    latitude: 25.113,
    longitude: 55.2,
  },
];

const memberProfiles: Record<string, Pick<BookingMember, 'emiratesId' | 'phone' | 'points'>> = {
  'member-layla': { emiratesId: '784-1990-1234567-1', phone: '+971501234567', points: 1240 },
  'member-sara': { emiratesId: '784-2015-7654321-2', phone: '+971509876543', points: 320 },
  'member-omar': { emiratesId: '784-1988-1122334-3', phone: '+971555551234', points: 890 },
};

let sessionMembers: BookingMember[] = [];

export function getBookingMembers(): BookingMember[] {
  const base = getVisitMembers().map((member) => {
    const profile = memberProfiles[member.id] ?? {
      emiratesId: '784-2000-0000000-0',
      phone: '+971500000000',
      points: 100,
    };
    return { ...member, ...profile };
  });
  return [...base, ...sessionMembers];
}

export function addBookingMember(input: {
  name: string;
  relation: BookingMember['relation'];
}): BookingMember {
  const firstName = input.name.trim().split(/\s+/)[0] || 'Member';
  const member: BookingMember = {
    id: `member-session-${Date.now()}`,
    firstName,
    name: input.name.trim(),
    relation: input.relation,
    isYou: false,
    emiratesId: '',
    phone: '',
    points: 0,
  };
  sessionMembers = [...sessionMembers, member];
  return member;
}

export function getSpecialtyById(id: string) {
  return bookingSpecialties.find((item) => item.id === id) ?? null;
}

export function getHospitalById(id: string) {
  return bookingHospitals.find((item) => item.id === id) ?? null;
}

export function getHospitalsForSpecialty(specialtyId: string) {
  return bookingHospitals.filter((hospital) => hospital.specialtyIds.includes(specialtyId));
}

export function countOffersForSpecialty(specialtyId: string, hospitalId?: string) {
  const base = specialtyId === 'derm' ? 3 : specialtyId === 'cardio' ? 2 : specialtyId === 'checkups' ? 4 : 1;
  return hospitalId ? Math.max(1, base - 1) : base;
}

const salesCodes: Record<string, string> = {
  LAYLA20: 'Layla Farouk',
  MOBADRA: 'Sara Al Hashimi',
  GOLD40: 'Omar Nasser',
  WELCOME: 'Hana Rizk',
};

export function lookupSalesCode(code: string): SalesCodeResult | null {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  const name = salesCodes[normalized];
  if (!name) return null;
  return { code: normalized, salespersonName: name };
}

function dateKey(daysFromToday: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().slice(0, 10);
}

function buildDay(offset: number, pattern: number): AvailabilityDay {
  const date = dateKey(offset);
  const fullyBooked = pattern === 0;
  const slotsLeft = pattern;

  const morning = [
    { id: `${date}-09:00`, time: '09:00', period: 'morning' as const, taken: pattern < 2 },
    { id: `${date}-10:00`, time: '10:00', period: 'morning' as const, taken: false },
    { id: `${date}-11:00`, time: '11:00', period: 'morning' as const, taken: pattern < 4 },
  ];
  const afternoon = [
    { id: `${date}-13:00`, time: '13:00', period: 'afternoon' as const, taken: false },
    { id: `${date}-14:30`, time: '14:30', period: 'afternoon' as const, taken: pattern < 3 },
    { id: `${date}-16:00`, time: '16:00', period: 'afternoon' as const, taken: false },
  ];
  const evening = [
    { id: `${date}-18:00`, time: '18:00', period: 'evening' as const, taken: pattern < 5 },
    { id: `${date}-19:00`, time: '19:00', period: 'evening' as const, taken: false },
    {
      id: offset === 2 ? CONFLICT_SLOT_ID : `${date}-20:00`,
      time: '20:00',
      period: 'evening' as const,
      taken: false,
    },
  ];

  const slots = fullyBooked
    ? [...morning, ...afternoon, ...evening].map((slot) => ({ ...slot, taken: true }))
    : [...morning, ...afternoon, ...evening];

  return {
    date,
    slotsLeft: fullyBooked ? 0 : slotsLeft,
    fullyBooked,
    slots,
  };
}

export function getAvailability(
  _hospitalId: string,
  _specialtyId: string,
  from?: string,
  to?: string,
): AvailabilityPayload {
  const patterns = [6, 4, 0, 5, 3, 7, 2, 5, 0, 4, 6, 3, 5, 1];
  const days = patterns.map((pattern, index) => buildDay(index, pattern));
  return {
    days: days.filter((day) => {
      if (from && day.date < from.slice(0, 10)) return false;
      if (to && day.date > to.slice(0, 10)) return false;
      return true;
    }),
  };
}

let createdVisits: Visit[] = [];

export function createVisitFromBooking(body: CreateVisitBody): CreateVisitResult {
  if (body.slotId === CONFLICT_SLOT_ID) {
    const error = new Error('Slot taken') as Error & { status: number };
    error.status = 409;
    throw error;
  }

  const specialty = getSpecialtyById(body.specialtyId);
  const hospital = getHospitalById(body.hospitalId);
  const member = getBookingMembers().find((item) => item.id === body.patientId);
  if (!specialty || !hospital || !member) {
    throw new Error('Invalid booking payload');
  }

  const day = body.slotId.startsWith('slot-')
    ? dateKey(2)
    : body.slotId.slice(0, 10);
  const time = body.slotId === CONFLICT_SLOT_ID ? '20:00' : body.slotId.slice(11) || '10:00';
  const [hour, minute] = time.split(':').map(Number);
  const dateTime = new Date(`${day}T${String(hour).padStart(2, '0')}:${String(minute || 0).padStart(2, '0')}:00`);
  const ticketCode = `MB-${58000 + (getAllVisits().length + createdVisits.length)}`;
  const id = `visit-booked-${Date.now()}`;

  const visit: Visit = {
    id,
    dateTime: dateTime.toISOString(),
    status: 'upcoming',
    specialty: specialty.label,
    specialtyId: specialty.id,
    hospital: {
      id: hospital.id,
      name: hospital.name,
      latitude: hospital.latitude,
      longitude: hospital.longitude,
    },
    doctor: 'Assigned on arrival',
    patient: {
      id: member.id,
      name: member.firstName,
      relation: member.relation,
    },
    offerId: body.offerId ?? null,
    pointsEarned: null,
    ticketCode,
  };

  createdVisits = [visit, ...createdVisits];
  appendVisit(visit);

  return {
    id: visit.id,
    ticketCode: ticketCode!,
    dateTime: visit.dateTime,
    specialty: visit.specialty,
    specialtyId: visit.specialtyId,
    hospital: visit.hospital,
    patient: visit.patient,
    offerId: visit.offerId,
  };
}

export function getCreatedVisit(id: string) {
  return createdVisits.find((visit) => visit.id === id) ?? getVisitById(id);
}

/** Patch visits fixture lookup — booking-created visits are readable via this helper. */
export function findBookingAwareVisit(id: string) {
  return createdVisits.find((visit) => visit.id === id) ?? getVisitById(id);
}
