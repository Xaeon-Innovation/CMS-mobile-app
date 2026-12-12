export type VisitRelation =
  | 'you'
  | 'daughter'
  | 'son'
  | 'partner'
  | 'parent'
  | 'spouse'
  | 'sibling'
  | 'other';

export type VisitStatus = 'upcoming' | 'completed' | 'cancelled' | 'no_show';

export type VisitPatient = {
  id: string;
  name: string;
  relation: VisitRelation;
};

export type VisitHospital = {
  id: string;
  name: string;
  latitude?: number;
  longitude?: number;
};

export type Visit = {
  id: string;
  dateTime: string;
  status: VisitStatus;
  specialty: string;
  specialtyId: string;
  hospital: VisitHospital;
  doctor: string;
  patient: VisitPatient;
  offerId: string | null;
  pointsEarned: number | null;
  ticketCode?: string;
};

export type VisitMember = {
  id: string;
  firstName: string;
  name: string;
  relation: VisitRelation;
  isYou: boolean;
};

export type VisitsFilter = {
  memberId: string | 'all';
  from?: string;
  to?: string;
};

export type VisitsPage = {
  items: Visit[];
  page: number;
  pageSize: number;
  total: number;
  nextPage: number | null;
  members: VisitMember[];
};

export type VisitsViewMode = 'calendar' | 'list';

/** 0 = Sunday … 6 = Saturday. UAE/Egypt default is Saturday. */
export type WeekStartDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const PAGE_SIZE = 8;

export const DEFAULT_WEEK_START: WeekStartDay = 6;
