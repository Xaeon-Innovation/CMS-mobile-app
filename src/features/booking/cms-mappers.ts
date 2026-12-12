import type {
  AvailabilityDay,
  AvailabilityPayload,
  AvailabilitySlot,
  BookingHospital,
  BookingMember,
  BookingSpecialty,
  SpecialtyIconKey,
} from '@/features/booking/types';

const ICON_BY_KEYWORD: Array<{ match: RegExp; key: SpecialtyIconKey }> = [
  { match: /derm|skin/i, key: 'derm' },
  { match: /lab|patholog|blood/i, key: 'lab' },
  { match: /pediatr|child/i, key: 'peds' },
  { match: /cardio|heart/i, key: 'cardio' },
  { match: /physio|rehab|physical/i, key: 'physio' },
  { match: /dent/i, key: 'dental' },
  { match: /eye|ophthal|optom/i, key: 'eye' },
  { match: /general|family|gp|internal/i, key: 'gp' },
  { match: /gyn|obstet|women/i, key: 'obgyn' },
  { match: /nutri|diet/i, key: 'nutrition' },
  { match: /ortho|bone|joint/i, key: 'ortho' },
  { match: /ent|ear|nose|throat/i, key: 'ent' },
  { match: /neuro|brain/i, key: 'neuro' },
  { match: /psych|mental/i, key: 'psych' },
  { match: /uro/i, key: 'urology' },
  { match: /gastro|digest/i, key: 'gastro' },
  { match: /endo|diabet|thyroid/i, key: 'endo' },
  { match: /check|package|screening/i, key: 'checkups' },
];

export function specialtyIconKey(name: string): SpecialtyIconKey {
  for (const item of ICON_BY_KEYWORD) {
    if (item.match.test(name)) return item.key;
  }
  return 'gp';
}

export function mapCmsSpeciality(row: {
  id: string;
  name: string;
  nameArabic?: string | null;
}): BookingSpecialty {
  return {
    id: row.id,
    label: row.name,
    iconKey: specialtyIconKey(row.name),
  };
}

const MONOGRAM = ['#0B6E4F', '#1B4D6E', '#8B5E3C', '#5C4B8A', '#B45309', '#0F766E'];

export function mapCmsHospital(
  row: { id: string; name: string; address?: string | null },
  specialtyIds: string[],
  index: number,
): BookingHospital {
  return {
    id: row.id,
    name: row.name,
    area: row.address?.trim() || 'UAE',
    distanceKm: 0,
    rating: 4.5,
    monogramColor: MONOGRAM[index % MONOGRAM.length],
    specialtyIds,
  };
}

export function mapPatientAsBookingMember(patient: {
  id: string;
  nameEnglish: string;
  phoneNumber?: string;
  points?: number;
}): BookingMember {
  const first = patient.nameEnglish.trim().split(/\s+/)[0] || patient.nameEnglish;
  return {
    id: patient.id,
    firstName: first,
    name: patient.nameEnglish,
    relation: 'you',
    isYou: true,
    emiratesId: '',
    phone: patient.phoneNumber ?? '',
    points: patient.points ?? 0,
  };
}

export function mapFamilyAsBookingMember(row: {
  id: string;
  firstName: string;
  lastName: string;
  relationship: string;
  phone?: string | null;
}): BookingMember {
  const relation = normalizeRelation(row.relationship);
  return {
    id: row.id,
    firstName: row.firstName,
    name: `${row.firstName} ${row.lastName}`.trim(),
    relation,
    isYou: false,
    emiratesId: '',
    phone: row.phone ?? '',
    points: 0,
  };
}

function normalizeRelation(value: string): BookingMember['relation'] {
  const v = value.toLowerCase();
  if (v.includes('daughter')) return 'daughter';
  if (v.includes('son')) return 'son';
  if (v.includes('spouse') || v.includes('wife') || v.includes('husband')) return 'spouse';
  if (v.includes('parent') || v.includes('mother') || v.includes('father')) return 'parent';
  if (v.includes('sibling') || v.includes('brother') || v.includes('sister')) return 'sibling';
  if (v.includes('partner')) return 'partner';
  return 'other';
}

/** Synthetic open slots for the next 14 days — CMS accepts preferredDate + preferredTime. */
export function buildOpenAvailability(from?: string, to?: string): AvailabilityPayload {
  const days: AvailabilityDay[] = [];
  const start = new Date();
  start.setHours(12, 0, 0, 0);

  for (let i = 0; i < 14; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const date = d.toISOString().slice(0, 10);
    if (from && date < from.slice(0, 10)) continue;
    if (to && date > to.slice(0, 10)) continue;

    const slots: AvailabilitySlot[] = [
      { id: `${date}-09:00`, time: '09:00', period: 'morning', taken: false },
      { id: `${date}-10:00`, time: '10:00', period: 'morning', taken: false },
      { id: `${date}-11:00`, time: '11:00', period: 'morning', taken: false },
      { id: `${date}-13:00`, time: '13:00', period: 'afternoon', taken: false },
      { id: `${date}-14:30`, time: '14:30', period: 'afternoon', taken: false },
      { id: `${date}-16:00`, time: '16:00', period: 'afternoon', taken: false },
      { id: `${date}-18:00`, time: '18:00', period: 'evening', taken: false },
      { id: `${date}-19:00`, time: '19:00', period: 'evening', taken: false },
      { id: `${date}-20:00`, time: '20:00', period: 'evening', taken: false },
    ];

    days.push({
      date,
      slotsLeft: slots.length,
      fullyBooked: false,
      slots,
    });
  }

  return { days };
}

export function parseSlotId(slotId: string): { date: string; time: string } {
  const date = slotId.slice(0, 10);
  const time = slotId.slice(11) || '09:00';
  return { date, time };
}
