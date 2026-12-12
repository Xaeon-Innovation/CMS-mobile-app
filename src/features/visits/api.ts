import { findBookingAwareVisit } from '@/features/booking/fixtures';
import {
  cancelVisit,
  filterVisits,
  getVisitById,
  getVisitMembers,
} from '@/features/visits/fixtures';
import { mapCmsAppointmentToVisit, visitMembersFromPatient } from '@/features/visits/cms-mappers';
import { PAGE_SIZE, type Visit, type VisitsFilter, type VisitsPage } from '@/features/visits/types';
import { ApiError, apiRequest } from '@/lib/api-client';
import { isApiConfigured } from '@/lib/api-config';
import { useAuthStore } from '@/stores/auth-store';

async function loadCmsVisits(): Promise<{ visits: Visit[]; members: ReturnType<typeof visitMembersFromPatient> }> {
  const patient = useAuthStore.getState().patient;
  if (!patient) throw new ApiError('Not signed in', 401);

  const [appointmentsData, familyData] = await Promise.all([
    apiRequest<{ appointments: Parameters<typeof mapCmsAppointmentToVisit>[0][] }>(
      '/mobile/appointments/my-appointments',
    ),
    apiRequest<{
      familyMembers: Array<{
        id: string;
        firstName: string;
        lastName: string;
        relationship: string;
      }>;
    }>('/mobile/family-members'),
  ]);

  const members = visitMembersFromPatient(
    { id: patient.id, nameEnglish: patient.nameEnglish },
    familyData.familyMembers ?? [],
  );

  const visits = (appointmentsData.appointments ?? []).map((apt) =>
    mapCmsAppointmentToVisit(apt, { id: patient.id, name: patient.nameEnglish }),
  );

  return { visits, members };
}

function paginate(
  items: Visit[],
  page: number,
  pageSize: number,
  members: VisitsPage['members'],
): VisitsPage {
  const start = (page - 1) * pageSize;
  const slice = items.slice(start, start + pageSize);
  const total = items.length;
  return {
    items: slice,
    page,
    pageSize,
    total,
    nextPage: start + pageSize < total ? page + 1 : null,
    members,
  };
}

function applyFilters(items: Visit[], filters: VisitsFilter): Visit[] {
  return items.filter((visit) => {
    if (filters.memberId !== 'all' && visit.patient.id !== filters.memberId) return false;
    const day = visit.dateTime.slice(0, 10);
    if (filters.from && day < filters.from.slice(0, 10)) return false;
    if (filters.to && day > filters.to.slice(0, 10)) return false;
    return true;
  });
}

export async function fetchVisits(filters: VisitsFilter): Promise<Visit[]> {
  if (!isApiConfigured()) {
    return filterVisits(filters.memberId, filters.from, filters.to);
  }
  const { visits } = await loadCmsVisits();
  return applyFilters(visits, filters);
}

export async function fetchVisitsPage(
  page: number,
  filters: VisitsFilter & { scope?: 'upcoming' | 'history' | 'all' },
): Promise<VisitsPage> {
  if (!isApiConfigured()) {
    const now = Date.now();
    let items = filterVisits(filters.memberId, filters.from, filters.to);
    if (filters.scope === 'upcoming') {
      items = items
        .filter((visit) => visit.status === 'upcoming' && new Date(visit.dateTime).getTime() >= now - 60_000)
        .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
    } else if (filters.scope === 'history') {
      items = items
        .filter((visit) => !(visit.status === 'upcoming' && new Date(visit.dateTime).getTime() >= now - 60_000))
        .sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());
    }
    return paginate(items, page, PAGE_SIZE, getVisitMembers());
  }

  const { visits, members } = await loadCmsVisits();
  const now = Date.now();
  let items = applyFilters(visits, filters);
  if (filters.scope === 'upcoming') {
    items = items
      .filter((visit) => visit.status === 'upcoming' && new Date(visit.dateTime).getTime() >= now - 60_000)
      .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
  } else if (filters.scope === 'history') {
    items = items
      .filter((visit) => !(visit.status === 'upcoming' && new Date(visit.dateTime).getTime() >= now - 60_000))
      .sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());
  }

  return paginate(items, page, PAGE_SIZE, members);
}

export async function fetchVisit(id: string): Promise<Visit | null> {
  if (!isApiConfigured()) {
    return findBookingAwareVisit(id) ?? getVisitById(id);
  }
  const { visits } = await loadCmsVisits();
  return visits.find((v) => v.id === id) ?? null;
}

export async function postCancelVisit(id: string): Promise<Visit | null> {
  if (!isApiConfigured()) {
    return cancelVisit(id);
  }
  try {
    const data = await apiRequest<{ appointment: Parameters<typeof mapCmsAppointmentToVisit>[0] }>(
      `/mobile/appointments/${id}/cancel`,
      { method: 'POST' },
    );
    const patient = useAuthStore.getState().patient;
    return mapCmsAppointmentToVisit(data.appointment, {
      id: patient?.id ?? '',
      name: patient?.nameEnglish ?? 'Patient',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new ApiError('Cancel is not available yet for this appointment', 404);
    }
    throw error;
  }
}
