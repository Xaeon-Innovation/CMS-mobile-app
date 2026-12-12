import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchAvailability,
  fetchBookingMembers,
  fetchHospitals,
  fetchSalesCode,
  fetchSpecialties,
  postVisit,
} from '@/features/booking/api';
import type { CreateVisitBody } from '@/features/booking/types';

export function useSpecialtiesQuery() {
  return useQuery({
    queryKey: ['booking', 'specialties'],
    queryFn: fetchSpecialties,
  });
}

export function useBookingMembersQuery() {
  return useQuery({
    queryKey: ['booking', 'members'],
    queryFn: fetchBookingMembers,
  });
}

export function useHospitalsQuery(specialtyId: string | null) {
  return useQuery({
    queryKey: ['booking', 'hospitals', specialtyId],
    queryFn: () => fetchHospitals(specialtyId!),
    enabled: Boolean(specialtyId),
  });
}

export function useAvailabilityQuery(
  hospitalId: string | null,
  specialtyId: string | null,
  from: string,
  to: string,
) {
  return useQuery({
    queryKey: ['booking', 'availability', hospitalId, specialtyId, from, to],
    queryFn: () =>
      fetchAvailability({
        hospitalId: hospitalId!,
        specialtyId: specialtyId!,
        from,
        to,
      }),
    enabled: Boolean(hospitalId && specialtyId),
  });
}

export function useSalesCodeQuery(code: string) {
  const normalized = code.trim().toUpperCase();
  return useQuery({
    queryKey: ['booking', 'sales-code', normalized],
    queryFn: () => fetchSalesCode(normalized),
    enabled: normalized.length >= 3,
    retry: false,
  });
}

export function useCreateVisitMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateVisitBody) => postVisit(body),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['visits'] });
      void client.invalidateQueries({ queryKey: ['home'] });
    },
  });
}
