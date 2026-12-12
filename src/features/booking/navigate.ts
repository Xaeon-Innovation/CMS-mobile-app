import { router, type Href } from 'expo-router';

import type { BookingParams, BookingStep } from '@/features/booking/types';
import { track } from '@/lib/analytics';

function bookHref(step: BookingStep, params?: Omit<BookingParams, 'step'>) {
  const next: Record<string, string> = { step };
  if (params?.offerId) next.offerId = params.offerId;
  if (params?.hospitalId) next.hospitalId = params.hospitalId;
  if (params?.specialtyId) next.specialtyId = params.specialtyId;
  if (params?.memberId) next.memberId = params.memberId;
  if (params?.visitId) next.visitId = params.visitId;
  if (params?.from) next.from = params.from;
  return { pathname: '/book/[step]', params: next } as Href;
}

export function openBooking(params?: BookingParams) {
  const step: BookingStep =
    params?.step === 'datetime' || params?.visitId ? 'datetime' : 'who';
  track('booking_started', {
    step,
    offerId: params?.offerId,
    specialtyId: params?.specialtyId,
    hospitalId: params?.hospitalId,
    from: params?.from,
  });
  router.push(bookHref(step, params));
}

export function pushBookingStep(step: BookingStep) {
  track('booking_step', { step });
  router.push(bookHref(step));
}

export function replaceBookingStep(step: BookingStep) {
  track('booking_step', { step });
  router.replace(bookHref(step));
}
