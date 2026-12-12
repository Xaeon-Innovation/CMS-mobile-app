import { Redirect, useLocalSearchParams } from 'expo-router';

export default function BookingRedirect() {
  const params = useLocalSearchParams<{
    offerId?: string;
    hospitalId?: string;
    specialtyId?: string;
    memberId?: string;
    visitId?: string;
    step?: string;
    from?: string;
  }>();

  const step = params.step === 'datetime' || params.visitId ? 'datetime' : 'who';

  return (
    <Redirect
      href={{
        pathname: '/book/[step]',
        params: {
          step,
          ...(params.offerId ? { offerId: String(params.offerId) } : {}),
          ...(params.hospitalId ? { hospitalId: String(params.hospitalId) } : {}),
          ...(params.specialtyId ? { specialtyId: String(params.specialtyId) } : {}),
          ...(params.memberId ? { memberId: String(params.memberId) } : {}),
          ...(params.visitId ? { visitId: String(params.visitId) } : {}),
          ...(params.from ? { from: String(params.from) } : {}),
        },
      }}
    />
  );
}
