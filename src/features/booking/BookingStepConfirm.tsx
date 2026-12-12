import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Button, Input, Text } from '@/components/ui';
import { BookingStickyCta } from '@/features/booking/BookingStickyCta';
import { useBookingCopy } from '@/features/booking/copy';
import { formatCtaDateTime, isValidE164, isValidEmiratesId } from '@/features/booking/format';
import { replaceBookingStep } from '@/features/booking/navigate';
import { useCreateVisitMutation, useSalesCodeQuery } from '@/features/booking/queries';
import { track } from '@/lib/analytics';
import { useBookingStore } from '@/stores/booking-store';
import { useToastStore } from '@/stores/toast-store';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

export function BookingStepConfirm() {
  const text = useBookingCopy();
  const memberId = useBookingStore((s) => s.memberId);
  const specialtyId = useBookingStore((s) => s.specialtyId);
  const hospitalId = useBookingStore((s) => s.hospitalId);
  const offerId = useBookingStore((s) => s.offerId);
  const slotId = useBookingStore((s) => s.slotId);
  const date = useBookingStore((s) => s.date);
  const slotTime = useBookingStore((s) => s.slotTime);
  const specialtyLabel = useBookingStore((s) => s.specialtyLabel);
  const hospitalName = useBookingStore((s) => s.hospitalName);
  const patientDetails = useBookingStore((s) => s.patientDetails);
  const salesCode = useBookingStore((s) => s.salesCode);
  const notes = useBookingStore((s) => s.notes);
  const setPatientDetails = useBookingStore((s) => s.setPatientDetails);
  const setSalesCode = useBookingStore((s) => s.setSalesCode);
  const setNotes = useBookingStore((s) => s.setNotes);
  const setSlot = useBookingStore((s) => s.setSlot);
  const setCreatedVisit = useBookingStore((s) => s.setCreatedVisit);

  const [touched, setTouched] = useState({ name: false, id: false, phone: false });
  const [edited, setEdited] = useState({ name: false, id: false, phone: false });
  const mutation = useCreateVisitMutation();
  const showToast = useToastStore((s) => s.show);

  const [debouncedCode, setDebouncedCode] = useState(salesCode);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedCode(salesCode), 350);
    return () => clearTimeout(timer);
  }, [salesCode]);

  const salesQuery = useSalesCodeQuery(debouncedCode);
  const trackedSalesCode = useRef<string | null>(null);
  useEffect(() => {
    if (salesQuery.data && debouncedCode.trim() && trackedSalesCode.current !== debouncedCode) {
      trackedSalesCode.current = debouncedCode;
      track('sales_code_applied', {
        code: debouncedCode,
        salesperson: salesQuery.data.salespersonName,
      });
    }
  }, [debouncedCode, salesQuery.data]);

  const idValid = !patientDetails.emiratesId || isValidEmiratesId(patientDetails.emiratesId);
  const phoneValid = !patientDetails.phone || isValidE164(patientDetails.phone);
  const canSubmit =
    Boolean(memberId && specialtyId && hospitalId && slotId && patientDetails.name.trim()) &&
    idValid &&
    phoneValid &&
    (!salesCode.trim() || Boolean(salesQuery.data));

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.screen,
          paddingBottom: 130,
          gap: 16,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            backgroundColor: colors.goldSoft,
            borderRadius: 16,
            padding: 12,
          }}
        >
          <Text tone="gold" variant="bodySm">
            {text.profileBanner}
          </Text>
        </View>

        <Input
          label={text.fullName}
          onChangeText={(value) => {
            setEdited((current) => ({ ...current, name: true }));
            setTouched((current) => ({ ...current, name: true }));
            setPatientDetails({ name: value });
          }}
          state={!edited.name ? 'autofilled' : 'default'}
          value={patientDetails.name}
        />

        <Input
          label={text.emiratesId}
          keyboardType="numbers-and-punctuation"
          message={text.invalidId}
          onChangeText={(value) => {
            setEdited((current) => ({ ...current, id: true }));
            setPatientDetails({ emiratesId: value });
            setTouched((current) => ({ ...current, id: true }));
          }}
          state={
            touched.id && !idValid ? 'error' : !edited.id && patientDetails.emiratesId ? 'autofilled' : 'default'
          }
          value={patientDetails.emiratesId}
        />

        <Input
          label={text.phone}
          keyboardType="phone-pad"
          message={text.invalidPhone}
          onChangeText={(value) => {
            setEdited((current) => ({ ...current, phone: true }));
            setPatientDetails({ phone: value });
            setTouched((current) => ({ ...current, phone: true }));
          }}
          state={
            touched.phone && !phoneValid
              ? 'error'
              : !edited.phone && patientDetails.phone
                ? 'autofilled'
                : 'default'
          }
          value={patientDetails.phone}
        />

        <Input
          autoCapitalize="characters"
          label={text.salesCode}
          onChangeText={setSalesCode}
          optional
          optionalLabel={text.optional}
          state={
            debouncedCode.length >= 3 && salesQuery.isFetched && !salesQuery.data && !salesQuery.isFetching
              ? 'error'
              : 'dashed'
          }
          message={text.salesBad}
          successMessage={
            salesQuery.data ? text.salesOk(salesQuery.data.salespersonName) : undefined
          }
          value={salesCode}
        />

        <Input
          label={text.notes}
          multiline
          onChangeText={setNotes}
          optional
          optionalLabel={text.optional}
          placeholder={text.notesPlaceholder}
          value={notes}
        />

        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: radius.card,
            padding: 16,
            gap: 10,
            ...shadow.card,
          }}
        >
          <Text variant="title">{text.summary}</Text>
          <SummaryRow label={text.specialtyLabel} value={specialtyLabel ?? '—'} />
          <SummaryRow label={text.hospitalLabel} value={hospitalName ?? '—'} />
          <SummaryRow
            label={text.datetimeCaption}
            value={date && slotTime ? formatCtaDateTime(date, slotTime).replace(' →', '') : '—'}
          />
          <View className="flex-row items-center justify-between">
            <Text tone="muted" variant="label">
              {text.points}
            </Text>
            <Text tone="gold" variant="label">
              {text.pointsValue}
            </Text>
          </View>
        </View>
      </ScrollView>

      <BookingStickyCta>
        <Button
          disabled={!canSubmit || mutation.isPending}
          fill
          label={text.confirmBooking}
          onPress={async () => {
            try {
              const visit = await mutation.mutateAsync({
                patientId: memberId!,
                specialtyId: specialtyId!,
                hospitalId: hospitalId!,
                slotId: slotId!,
                offerId: offerId ?? undefined,
                salesCode: salesCode.trim() || undefined,
                notes: notes.trim() || undefined,
              });
              setCreatedVisit({
                id: visit.id,
                ticketCode: visit.ticketCode,
                dateTime: visit.dateTime,
              });
              void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
                () => undefined,
              );
              track('booking_completed', {
                visitId: visit.id,
                offerId: offerId ?? undefined,
                salesCode: salesCode.trim() || undefined,
              });
              replaceBookingStep('success');
            } catch (error) {
              const status = (error as { status?: number })?.status;
              if (status === 409) {
                setSlot(null, null);
                showToast(text.slotTaken);
                replaceBookingStep('datetime');
                return;
              }
              showToast(text.slotTaken);
            }
          }}
        />
      </BookingStickyCta>
    </View>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between" style={{ gap: 12 }}>
      <Text tone="muted" variant="label">
        {label}
      </Text>
      <Text style={{ flexShrink: 1, textAlign: 'right' }} variant="label">
        {value}
      </Text>
    </View>
  );
}
