import { apiRequest } from '@/lib/api-client';
import type { EmployeeSummary, PatientSummary } from '@/stores/auth-store';

export type PatientAuthResult = {
  accessToken: string;
  refreshToken: string;
  patient: PatientSummary;
  expiresIn?: string;
};

export type EmployeeAuthResult = {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    name: string;
    phone: string;
    role: string;
    roles?: string[];
  };
  expiresIn?: string;
};

export async function patientLogin(phone: string, password: string): Promise<PatientAuthResult> {
  return apiRequest<PatientAuthResult>('/mobile/patient/login', {
    method: 'POST',
    auth: false,
    body: { phone, password },
  });
}

export async function patientSignup(input: {
  name: string;
  phone: string;
  nationalId: string;
  password: string;
  dob?: string;
  gender?: string;
}): Promise<PatientAuthResult> {
  return apiRequest<PatientAuthResult>('/mobile/patient/signup', {
    method: 'POST',
    auth: false,
    body: input,
  });
}

export async function fetchPatientMe(): Promise<{ patient: PatientSummary }> {
  return apiRequest<{ patient: PatientSummary }>('/mobile/patient/me');
}

export async function employeeLogin(phone: string, password: string): Promise<EmployeeAuthResult> {
  return apiRequest<EmployeeAuthResult>('/auth/login', {
    method: 'POST',
    auth: false,
    body: { phone, password },
  });
}

export function toEmployeeSummary(user: EmployeeAuthResult['user']): EmployeeSummary {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    role: user.role,
    roles: user.roles?.length ? user.roles : [user.role],
  };
}
