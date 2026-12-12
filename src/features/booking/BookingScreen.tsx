import { ArrowLeft, X } from 'lucide-react-native';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton, Stepper, Text } from '@/components/ui';
import { BookingStepConfirm } from '@/features/booking/BookingStepConfirm';
import { BookingStepDatetime } from '@/features/booking/BookingStepDatetime';
import { BookingStepSuccess } from '@/features/booking/BookingStepSuccess';
import { BookingStepWho } from '@/features/booking/BookingStepWho';
import { useBookingCopy } from '@/features/booking/copy';
import { replaceBookingStep } from '@/features/booking/navigate';
import type { BookingStep } from '@/features/booking/types';
import { useBookingStore } from '@/stores/booking-store';
import { colors, spacing } from '@/theme/tokens';

function normalizeStep(value: string | string[] | undefined): BookingStep {
  const step = Array.isArray(value) ? value[0] : value;
  if (step === 'datetime' || step === 'confirm' || step === 'success' || step === 'who') {
    return step;
  }
  return 'who';
}

export function BookingScreen() {
  const text = useBookingCopy();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ step?: string }>();
  const step = normalizeStep(params.step);
  const reset = useBookingStore((s) => s.reset);

  const stepperIndex = step === 'who' ? 0 : step === 'datetime' ? 1 : 2;
  const caption =
    step === 'who' ? text.whoCaption : step === 'datetime' ? text.datetimeCaption : text.confirmCaption;

  function close() {
    reset();
    if (router.canGoBack()) router.back();
    else router.replace('/visits');
  }

  function back() {
    if (step === 'datetime') replaceBookingStep('who');
    else if (step === 'confirm') replaceBookingStep('datetime');
    else close();
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream, paddingTop: insets.top + 8 }}>
      {step !== 'success' ? (
        <View style={{ paddingHorizontal: spacing.screen, gap: 14, marginBottom: 12 }}>
          <View className="flex-row items-center" style={{ minHeight: 40 }}>
            <View style={{ width: 40 }}>
              {step === 'who' ? (
                <IconButton accessibilityLabel={text.close} icon={X} onPress={close} />
              ) : (
                <IconButton accessibilityLabel={text.back} icon={ArrowLeft} onPress={back} />
              )}
            </View>
            <Text style={{ flex: 1, textAlign: 'center' }} variant="title">
              {text.title}
            </Text>
            <View style={{ width: 40 }} />
          </View>
          <View style={{ gap: 8 }}>
            <Stepper current={stepperIndex as 0 | 1 | 2} />
            <Text tone="muted" variant="labelSm">
              {text.stepOf(stepperIndex + 1, caption)}
            </Text>
          </View>
        </View>
      ) : null}

      <View style={{ flex: 1 }}>
        {step === 'who' ? <BookingStepWho /> : null}
        {step === 'datetime' ? <BookingStepDatetime /> : null}
        {step === 'confirm' ? <BookingStepConfirm /> : null}
        {step === 'success' ? <BookingStepSuccess /> : null}
      </View>
    </View>
  );
}
