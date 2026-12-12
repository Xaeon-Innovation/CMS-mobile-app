import { apiRequest } from '@/lib/api-client';

export type StaffLead = {
  id: string;
  patientName: string;
  phoneNumber: string;
  specialty: string;
  hospital: string;
  hospitalPending: boolean;
  status: string;
  scheduledDate: string;
  createdAt: string;
  coordinator?: string;
  salesPerson?: string;
  notes?: string;
};

export type StaffLeadsPage = {
  items: StaffLead[];
  total: number;
  page: number;
  pages: number;
};

type MobileLeadsResponse = {
  success?: boolean;
  appointments: any[];
  total: number;
  page: number;
  pages: number;
};

function mapLead(apt: any): StaffLead {
  const specs =
    apt.appointmentSpecialities?.map((as: any) => as.speciality?.name).filter(Boolean) || [];
  const specialty = specs.length > 0 ? specs.join(', ') : apt.speciality || '—';
  const notes = apt.notes || '';
  const hospitalPending = notes.includes('[cms-hospital-pending]');
  return {
    id: apt.id,
    patientName: apt.patient?.nameEnglish || apt.patientName || 'Unknown',
    phoneNumber: apt.patient?.phoneNumber || apt.phoneNumber || '—',
    specialty,
    hospital: hospitalPending
      ? 'Pending assignment'
      : apt.hospital?.name || (typeof apt.hospital === 'string' ? apt.hospital : '—'),
    hospitalPending,
    status: apt.status || 'scheduled',
    scheduledDate: apt.scheduledDate || apt.dateTime || '',
    createdAt: apt.createdAt || '',
    coordinator: apt.coordinator || undefined,
    salesPerson:
      typeof apt.salesPerson === 'string'
        ? apt.salesPerson
        : apt.salesPerson?.name || undefined,
    notes,
  };
}

export async function fetchStaffMobileLeads(params?: {
  page?: number;
  limit?: number;
  status?: string;
}): Promise<StaffLeadsPage> {
  const query = new URLSearchParams({
    page: String(params?.page ?? 1),
    limit: String(params?.limit ?? 30),
  });
  if (params?.status && params.status !== 'all') query.set('status', params.status);

  const body = await apiRequest<MobileLeadsResponse>(
    `/appointment/mobile-leads?${query.toString()}`,
  );

  return {
    items: (body.appointments || []).map(mapLead),
    total: body.total ?? 0,
    page: body.page ?? 1,
    pages: body.pages ?? 0,
  };
}

export async function fetchStaffTodaySummary(): Promise<{
  leadsToday: number;
  scheduled: number;
  pendingHospital: number;
}> {
  const page = await fetchStaffMobileLeads({ page: 1, limit: 100 });
  const today = new Date().toISOString().slice(0, 10);
  const todayItems = page.items.filter((item) => item.scheduledDate.slice(0, 10) === today);
  return {
    leadsToday: todayItems.length,
    scheduled: todayItems.filter((i) => i.status === 'scheduled' || i.status === 'assigned')
      .length,
    pendingHospital: page.items.filter((i) => i.hospitalPending).length,
  };
}
