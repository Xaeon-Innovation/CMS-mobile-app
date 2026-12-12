import { create } from 'zustand';

import { addBookingMember, getBookingMembers, getHospitalById, getSpecialtyById } from '@/features/booking/fixtures';
import type { BookingMember, BookingParams, BookingStep } from '@/features/booking/types';
import type { VisitRelation } from '@/features/visits/types';

type PatientDetails = {
  name: string;
  emiratesId: string;
  phone: string;
};

type BookingState = {
  memberId: string | null;
  specialtyId: string | null;
  hospitalId: string | null;
  offerId: string | null;
  date: string | null;
  slotId: string | null;
  slotTime: string | null;
  patientDetails: PatientDetails;
  salesCode: string;
  notes: string;
  pendingNotes: string | null;
  fromAi: boolean;
  createdVisitId: string | null;
  ticketCode: string | null;
  createdDateTime: string | null;
  specialtyLabel: string | null;
  hospitalName: string | null;
  hospitalMonogramColor: string | null;
  memberName: string | null;
  memberFirstName: string | null;
  sessionMembers: BookingMember[];
  hydrateFromParams: (params: BookingParams) => BookingStep;
  setMember: (member: BookingMember) => void;
  setSpecialty: (id: string, label: string) => void;
  setHospital: (id: string, name: string, monogramColor: string) => void;
  setOfferId: (id: string | null) => void;
  setDate: (date: string | null) => void;
  setSlot: (slotId: string | null, time: string | null) => void;
  setPatientDetails: (details: Partial<PatientDetails>) => void;
  setSalesCode: (code: string) => void;
  setNotes: (notes: string) => void;
  setPendingNotes: (notes: string | null) => void;
  applyNewMember: (input: { name: string; relation: VisitRelation }) => BookingMember;
  setCreatedVisit: (visit: {
    id: string;
    ticketCode: string;
    dateTime: string;
  }) => void;
  reset: () => void;
};

const emptyDetails: PatientDetails = { name: '', emiratesId: '', phone: '' };

function fillFromMember(member: BookingMember | undefined): PatientDetails {
  if (!member) return emptyDetails;
  return {
    name: member.name,
    emiratesId: member.emiratesId,
    phone: member.phone,
  };
}

const initial = {
  memberId: null as string | null,
  specialtyId: null as string | null,
  hospitalId: null as string | null,
  offerId: null as string | null,
  date: null as string | null,
  slotId: null as string | null,
  slotTime: null as string | null,
  patientDetails: emptyDetails,
  salesCode: '',
  notes: '',
  pendingNotes: null as string | null,
  fromAi: false,
  createdVisitId: null as string | null,
  ticketCode: null as string | null,
  createdDateTime: null as string | null,
  specialtyLabel: null as string | null,
  hospitalName: null as string | null,
  hospitalMonogramColor: null as string | null,
  memberName: null as string | null,
  memberFirstName: null as string | null,
  sessionMembers: [] as BookingMember[],
};

export const useBookingStore = create<BookingState>((set, get) => ({
  ...initial,

  hydrateFromParams: (params) => {
    const members = [...getBookingMembers(), ...get().sessionMembers];
    const member =
      (params.memberId ? members.find((item) => item.id === params.memberId) : null) ??
      members.find((item) => item.isYou) ??
      members[0];

    const specialty = params.specialtyId ? getSpecialtyById(params.specialtyId) : null;
    const hospital = params.hospitalId ? getHospitalById(params.hospitalId) : null;
    const fromAi = params.from === 'ai';
    const notes = fromAi ? (get().pendingNotes ?? '') : '';

    set({
      ...initial,
      sessionMembers: get().sessionMembers,
      memberId: member?.id ?? null,
      memberName: member?.name ?? null,
      memberFirstName: member?.firstName ?? null,
      patientDetails: fillFromMember(member),
      specialtyId: specialty?.id ?? params.specialtyId ?? null,
      specialtyLabel: specialty?.label ?? null,
      hospitalId: hospital?.id ?? params.hospitalId ?? null,
      hospitalName: hospital?.name ?? null,
      hospitalMonogramColor: hospital?.monogramColor ?? null,
      offerId: params.offerId ?? null,
      notes,
      pendingNotes: null,
      fromAi,
    });

    if (params.step === 'datetime' || params.visitId) return 'datetime';
    return 'who';
  },

  setMember: (member) =>
    set({
      memberId: member.id,
      memberName: member.name,
      memberFirstName: member.firstName,
      patientDetails: fillFromMember(member),
    }),

  setSpecialty: (id, label) => {
    const current = get();
    const hospitalStillValid =
      current.hospitalId &&
      getHospitalById(current.hospitalId)?.specialtyIds.includes(id);
    set({
      specialtyId: id,
      specialtyLabel: label,
      hospitalId: hospitalStillValid ? current.hospitalId : null,
      hospitalName: hospitalStillValid ? current.hospitalName : null,
      hospitalMonogramColor: hospitalStillValid ? current.hospitalMonogramColor : null,
      date: null,
      slotId: null,
      slotTime: null,
    });
  },

  setHospital: (id, name, monogramColor) =>
    set({
      hospitalId: id,
      hospitalName: name,
      hospitalMonogramColor: monogramColor,
      date: null,
      slotId: null,
      slotTime: null,
    }),

  setOfferId: (offerId) => set({ offerId }),

  setDate: (date) => set({ date, slotId: null, slotTime: null }),

  setSlot: (slotId, slotTime) => set({ slotId, slotTime }),

  setPatientDetails: (details) =>
    set((state) => ({ patientDetails: { ...state.patientDetails, ...details } })),

  setSalesCode: (salesCode) => set({ salesCode: salesCode.toUpperCase() }),

  setNotes: (notes) => set({ notes }),

  setPendingNotes: (pendingNotes) => set({ pendingNotes }),

  applyNewMember: (input) => {
    const member = addBookingMember(input);
    set((state) => ({
      sessionMembers: [...state.sessionMembers, member],
      memberId: member.id,
      memberName: member.name,
      memberFirstName: member.firstName,
      patientDetails: fillFromMember(member),
    }));
    return member;
  },

  setCreatedVisit: ({ id, ticketCode, dateTime }) =>
    set({ createdVisitId: id, ticketCode, createdDateTime: dateTime }),

  reset: () => set({ ...initial, sessionMembers: get().sessionMembers }),
}));
