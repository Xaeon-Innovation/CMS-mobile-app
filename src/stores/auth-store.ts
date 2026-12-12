import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import {
  bindAuthHandlers,
  setAuthSubjectHint,
} from '@/lib/api-client';
import { isApiConfigured } from '@/lib/api-config';

const STORAGE_KEY = 'mobadra.auth.v1';

export type AuthSubject = 'patient' | 'employee';

export type StaffRole =
  | 'admin'
  | 'team_leader'
  | 'coordinator'
  | 'sales'
  | 'data_entry'
  | 'finance'
  | 'driver'
  | 'super_admin'
  | 'observer'
  | string;

export type PatientSummary = {
  id: string;
  nameEnglish: string;
  nameArabic: string;
  phoneNumber: string;
  points: number;
  profileImageUrl: string | null;
};

export type EmployeeSummary = {
  id: string;
  name: string;
  phone: string;
  role: StaffRole;
  roles: StaffRole[];
};

type PersistedAuth = {
  subject: AuthSubject;
  accessToken: string;
  refreshToken: string;
  patient: PatientSummary | null;
  employee: EmployeeSummary | null;
};

type AuthState = {
  hydrated: boolean;
  subject: AuthSubject | null;
  accessToken: string | null;
  refreshToken: string | null;
  patient: PatientSummary | null;
  employee: EmployeeSummary | null;
  hydrate: () => Promise<void>;
  setPatientSession: (payload: {
    accessToken: string;
    refreshToken: string;
    patient: PatientSummary;
  }) => Promise<void>;
  setEmployeeSession: (payload: {
    accessToken: string;
    refreshToken: string;
    employee: EmployeeSummary;
  }) => Promise<void>;
  updateTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: () => boolean;
  primaryStaffRole: () => StaffRole | null;
};

async function persist(state: PersistedAuth | null) {
  if (!state) {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return;
  }
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function wireHandlers(get: () => AuthState, set: (partial: Partial<AuthState>) => void) {
  bindAuthHandlers({
    getAccessToken: () => get().accessToken,
    getRefreshToken: () => get().refreshToken,
    setTokens: (access, refresh) => {
      void get().updateTokens(access, refresh);
    },
    onAuthFailure: () => {
      void get().logout();
    },
  });
}

const STAFF_PRIORITY: StaffRole[] = [
  'admin',
  'super_admin',
  'team_leader',
  'coordinator',
  'sales',
  'finance',
  'data_entry',
  'driver',
  'observer',
];

export const useAuthStore = create<AuthState>((set, get) => {
  wireHandlers(get, set);

  return {
    hydrated: false,
    subject: null,
    accessToken: null,
    refreshToken: null,
    patient: null,
    employee: null,

    hydrate: async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as PersistedAuth;
          if (parsed.accessToken && parsed.refreshToken && parsed.subject) {
            setAuthSubjectHint(parsed.subject);
            set({
              subject: parsed.subject,
              accessToken: parsed.accessToken,
              refreshToken: parsed.refreshToken,
              patient: parsed.patient,
              employee: parsed.employee,
            });
          }
        }
      } catch {
        /* ignore corrupt storage */
      } finally {
        // Offline / presentation mode: enter as demo patient without CMS login.
        if (!isApiConfigured() && !get().accessToken) {
          setAuthSubjectHint('patient');
          set({
            subject: 'patient',
            accessToken: 'demo',
            refreshToken: 'demo',
            patient: {
              id: 'member-layla',
              nameEnglish: 'Layla Hassan',
              nameArabic: 'ليلى حسن',
              phoneNumber: '+971500000000',
              points: 1240,
              profileImageUrl: null,
            },
            employee: null,
          });
        }
        set({ hydrated: true });
      }
    },

    setPatientSession: async ({ accessToken, refreshToken, patient }) => {
      setAuthSubjectHint('patient');
      set({
        subject: 'patient',
        accessToken,
        refreshToken,
        patient,
        employee: null,
      });
      await persist({
        subject: 'patient',
        accessToken,
        refreshToken,
        patient,
        employee: null,
      });
    },

    setEmployeeSession: async ({ accessToken, refreshToken, employee }) => {
      setAuthSubjectHint('employee');
      set({
        subject: 'employee',
        accessToken,
        refreshToken,
        employee,
        patient: null,
      });
      await persist({
        subject: 'employee',
        accessToken,
        refreshToken,
        patient: null,
        employee,
      });
    },

    updateTokens: async (accessToken, refreshToken) => {
      const current = get();
      if (!current.subject) return;
      set({ accessToken, refreshToken });
      await persist({
        subject: current.subject,
        accessToken,
        refreshToken,
        patient: current.patient,
        employee: current.employee,
      });
    },

    logout: async () => {
      set({
        subject: null,
        accessToken: null,
        refreshToken: null,
        patient: null,
        employee: null,
      });
      await persist(null);
    },

    isAuthenticated: () => {
      if (!isApiConfigured()) return true;
      return Boolean(get().accessToken && get().subject);
    },

    primaryStaffRole: () => {
      const employee = get().employee;
      if (!employee) return null;
      const roles = employee.roles?.length ? employee.roles : [employee.role];
      for (const role of STAFF_PRIORITY) {
        if (roles.includes(role)) return role;
      }
      return roles[0] ?? null;
    },
  };
});
