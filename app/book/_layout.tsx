import { useEffect, useRef } from 'react';
import { Stack, useGlobalSearchParams } from 'expo-router';

import { replaceBookingStep } from '@/features/booking/navigate';
import { useBookingStore } from '@/stores/booking-store';
import { colors } from '@/theme/tokens';

function single(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default function BookLayout() {
  const params = useGlobalSearchParams<{
    step?: string;
    offerId?: string;
    hospitalId?: string;
    specialtyId?: string;
    memberId?: string;
    visitId?: string;
    from?: string;
  }>();
  const hydrateFromParams = useBookingStore((s) => s.hydrateFromParams);
  const didHydrate = useRef(false);

  useEffect(() => {
    if (didHydrate.current) return;
    didHydrate.current = true;
    const target = hydrateFromParams({
      offerId: single(params.offerId),
      hospitalId: single(params.hospitalId),
      specialtyId: single(params.specialtyId),
      memberId: single(params.memberId),
      visitId: single(params.visitId),
      from: single(params.from),
      step: single(params.step),
    });
    const current = single(params.step) ?? 'who';
    if (target !== current && current !== 'success') {
      replaceBookingStep(target);
    }
  }, [hydrateFromParams, params]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.cream },
        animation: 'slide_from_right',
      }}
    />
  );
}
