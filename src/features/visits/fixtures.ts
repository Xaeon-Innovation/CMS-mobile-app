import type { Visit, VisitMember } from '@/features/visits/types';

export const visitMembers: VisitMember[] = [
  {
    id: 'member-layla',
    firstName: 'Layla',
    name: 'Layla Hassan',
    relation: 'you',
    isYou: true,
  },
  {
    id: 'member-sara',
    firstName: 'Sara',
    name: 'Sara Hassan',
    relation: 'daughter',
    isYou: false,
  },
  {
    id: 'member-omar',
    firstName: 'Omar',
    name: 'Omar Hassan',
    relation: 'partner',
    isYou: false,
  },
];

function at(daysFromToday: number, hour: number, minute = 0) {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString();
}

const hospitals = {
  cmc: {
    id: 'hosp-cmc',
    name: 'Clemenceau Medical Center',
    latitude: 33.896,
    longitude: 35.482,
  },
  medcare: {
    id: 'hosp-medcare',
    name: 'Medcare Hospital',
    latitude: 25.112,
    longitude: 55.192,
  },
  zahra: {
    id: 'hosp-zahra',
    name: 'Al Zahra Hospital',
    latitude: 25.346,
    longitude: 55.403,
  },
} as const;

let seed: Visit[] = [
  {
    id: 'visit-tomorrow',
    dateTime: at(1, 10, 30),
    status: 'upcoming',
    specialty: 'Dermatology consultation',
    specialtyId: 'derm',
    hospital: hospitals.cmc,
    doctor: 'Dr. Nadine Farah',
    patient: { id: 'member-layla', name: 'Layla', relation: 'you' },
    offerId: null,
    pointsEarned: null,
    ticketCode: 'MB-4821',
  },
  {
    id: 'visit-today-lab',
    dateTime: at(0, 16, 0),
    status: 'upcoming',
    specialty: 'Lab blood panel',
    specialtyId: 'lab',
    hospital: hospitals.medcare,
    doctor: 'Lab desk',
    patient: { id: 'member-layla', name: 'Layla', relation: 'you' },
    offerId: 'offer-heart',
    pointsEarned: null,
    ticketCode: 'MB-4822',
  },
  {
    id: 'visit-sara-peds',
    dateTime: at(3, 9, 15),
    status: 'upcoming',
    specialty: 'Pediatrics check-up',
    specialtyId: 'peds',
    hospital: hospitals.zahra,
    doctor: 'Dr. Hana Rizk',
    patient: { id: 'member-sara', name: 'Sara', relation: 'daughter' },
    offerId: 'offer-vision',
    pointsEarned: null,
    ticketCode: 'MB-4901',
  },
  {
    id: 'visit-omar-cardio',
    dateTime: at(5, 11, 0),
    status: 'upcoming',
    specialty: 'Cardiology follow-up',
    specialtyId: 'cardio',
    hospital: hospitals.medcare,
    doctor: 'Dr. Karim Nasser',
    patient: { id: 'member-omar', name: 'Omar', relation: 'partner' },
    offerId: null,
    pointsEarned: null,
    ticketCode: 'MB-4910',
  },
  {
    id: 'visit-next-week-derm',
    dateTime: at(8, 14, 45),
    status: 'upcoming',
    specialty: 'Dermatology follow-up',
    specialtyId: 'derm',
    hospital: hospitals.cmc,
    doctor: 'Dr. Nadine Farah',
    patient: { id: 'member-layla', name: 'Layla', relation: 'you' },
    offerId: 'offer-skin',
    pointsEarned: null,
    ticketCode: 'MB-4920',
  },
  {
    id: 'visit-past-physio',
    dateTime: at(-2, 15, 0),
    status: 'completed',
    specialty: 'Physiotherapy session',
    specialtyId: 'physio',
    hospital: hospitals.zahra,
    doctor: 'Dr. Maya Abboud',
    patient: { id: 'member-layla', name: 'Layla', relation: 'you' },
    offerId: 'offer-physio',
    pointsEarned: 40,
    ticketCode: 'MB-4701',
  },
  {
    id: 'visit-past-dental',
    dateTime: at(-5, 10, 0),
    status: 'completed',
    specialty: 'Dental cleaning',
    specialtyId: 'dental',
    hospital: hospitals.zahra,
    doctor: 'Dr. Rami Khouri',
    patient: { id: 'member-sara', name: 'Sara', relation: 'daughter' },
    offerId: null,
    pointsEarned: 25,
    ticketCode: 'MB-4688',
  },
  {
    id: 'visit-past-eye',
    dateTime: at(-9, 12, 30),
    status: 'cancelled',
    specialty: 'Eye exam',
    specialtyId: 'eye',
    hospital: hospitals.cmc,
    doctor: 'Dr. Samer Haddad',
    patient: { id: 'member-layla', name: 'Layla', relation: 'you' },
    offerId: null,
    pointsEarned: null,
    ticketCode: 'MB-4602',
  },
  {
    id: 'visit-past-gp',
    dateTime: at(-12, 9, 0),
    status: 'no_show',
    specialty: 'General practice',
    specialtyId: 'gp',
    hospital: hospitals.medcare,
    doctor: 'Dr. Lina Mansour',
    patient: { id: 'member-omar', name: 'Omar', relation: 'partner' },
    offerId: null,
    pointsEarned: null,
    ticketCode: 'MB-4550',
  },
  {
    id: 'visit-past-maternity',
    dateTime: at(-18, 11, 30),
    status: 'completed',
    specialty: 'Maternity wellness visit',
    specialtyId: 'obgyn',
    hospital: hospitals.medcare,
    doctor: 'Dr. Amal Saad',
    patient: { id: 'member-layla', name: 'Layla', relation: 'you' },
    offerId: 'offer-maternity',
    pointsEarned: 50,
    ticketCode: 'MB-4490',
  },
  {
    id: 'visit-same-day-double',
    dateTime: at(-2, 11, 0),
    status: 'completed',
    specialty: 'Nutrition consult',
    specialtyId: 'nutrition',
    hospital: hospitals.cmc,
    doctor: 'Dr. Yasmin Fadel',
    patient: { id: 'member-layla', name: 'Layla', relation: 'you' },
    offerId: null,
    pointsEarned: 20,
    ticketCode: 'MB-4700',
  },
  {
    id: 'visit-upcoming-sara-vaccine',
    dateTime: at(1, 14, 0),
    status: 'upcoming',
    specialty: 'Vaccination',
    specialtyId: 'peds',
    hospital: hospitals.zahra,
    doctor: 'Nurse unit',
    patient: { id: 'member-sara', name: 'Sara', relation: 'daughter' },
    offerId: null,
    pointsEarned: null,
    ticketCode: 'MB-4825',
  },
];

export function getVisitMembers() {
  return visitMembers;
}

export function getAllVisits() {
  return seed
    .slice()
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
}

export function getVisitById(id: string) {
  return seed.find((visit) => visit.id === id) ?? null;
}

export function filterVisits(memberId: string | 'all', from?: string, to?: string) {
  return getAllVisits().filter((visit) => {
    if (memberId !== 'all' && visit.patient.id !== memberId) return false;
    const time = new Date(visit.dateTime).getTime();
    if (from && time < new Date(from).getTime()) return false;
    if (to && time > new Date(to).getTime()) return false;
    return true;
  });
}

export function cancelVisit(id: string) {
  seed = seed.map((visit) =>
    visit.id === id && visit.status === 'upcoming'
      ? { ...visit, status: 'cancelled' as const, pointsEarned: null }
      : visit,
  );
  return getVisitById(id);
}

export function appendVisit(visit: Visit) {
  seed = [visit, ...seed];
  return visit;
}
