import type { VisitRelation } from '@/features/visits/types';

export type BookingStep = 'who' | 'datetime' | 'confirm' | 'success';

export type SpecialtyIconKey =
  | 'derm'
  | 'lab'
  | 'peds'
  | 'cardio'
  | 'physio'
  | 'dental'
  | 'eye'
  | 'gp'
  | 'obgyn'
  | 'nutrition'
  | 'ortho'
  | 'ent'
  | 'neuro'
  | 'psych'
  | 'urology'
  | 'gastro'
  | 'endo'
  | 'checkups';

export type BookingSpecialty = {
  id: string;
  label: string;
  iconKey: SpecialtyIconKey;
};

export type BookingHospital = {
  id: string;
  name: string;
  area: string;
  distanceKm: number;
  rating: number;
  monogramColor: string;
  specialtyIds: string[];
  latitude?: number;
  longitude?: number;
};

export type BookingMember = {
  id: string;
  firstName: string;
  name: string;
  relation: VisitRelation;
  isYou: boolean;
  emiratesId: string;
  phone: string;
  points: number;
};

export type SlotPeriod = 'morning' | 'afternoon' | 'evening';

export type AvailabilitySlot = {
  id: string;
  time: string;
  period: SlotPeriod;
  taken: boolean;
};

export type AvailabilityDay = {
  date: string;
  slotsLeft: number;
  fullyBooked: boolean;
  slots: AvailabilitySlot[];
};

export type AvailabilityPayload = {
  days: AvailabilityDay[];
};

export type SalesCodeResult = {
  code: string;
  salespersonName: string;
};

export type CreateVisitBody = {
  patientId: string;
  specialtyId: string;
  hospitalId: string;
  slotId: string;
  offerId?: string;
  salesCode?: string;
  notes?: string;
};

export type CreateVisitResult = {
  id: string;
  ticketCode: string;
  dateTime: string;
  specialty: string;
  specialtyId: string;
  hospital: { id: string; name: string };
  patient: { id: string; name: string; relation: VisitRelation };
  offerId: string | null;
};

export type BookingParams = {
  offerId?: string;
  hospitalId?: string;
  specialtyId?: string;
  memberId?: string;
  visitId?: string;
  step?: string;
  from?: string;
};

export const BOOKING_POINTS_TEASER = 40;
export const CONFLICT_SLOT_ID = 'slot-conflict';
