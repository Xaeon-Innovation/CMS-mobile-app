import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PressableScale } from '@/components/ui/PressableScale';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useFamilyCopy } from '@/features/family/copy';
import { useClaimTransferMutation, useTransferQuery } from '@/features/family/queries';
import { track } from '@/lib/analytics';
import { mirrorStyle } from '@/lib/direction';
import { useToastStore } from '@/stores/toast-store';
import { colors, layout, shadow, spacing } from '@/theme/tokens';

/**
 * Deep link: mobadra://claim?token=…
 * Flow: OTP → password → POST /transfer/claim (one DB transaction on server).
 */
export function ClaimScreen() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const text = useFamilyCopy();
  const showToast = useToastStore((s) => s.show);
  const transfer = useTransferQuery(token ?? null);
  const claim = useClaimTransferMutation();

  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const request = transfer.data;
  const invalid =
    !token ||
    transfer.isError ||
    (transfer.isSuccess && (!request || request.status !== 'pending'));

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const onClaim = () => {
    if (!token) return;
    setError(null);
    claim.mutate(
      { token, otp: otp.trim(), password },
      {
        onSuccess: () => {
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
            () => undefined,
          );
          track('transfer_invite_claimed', { token });
          showToast(text.claimSuccess);
          router.replace('/');
        },
        onError: (err) => {
          const message = err instanceof Error ? err.message : '';
          if (message === 'OTP_INVALID') setError(text.otp);
          else if (message === 'PASSWORD_WEAK') setError(text.passwordHint);
          else if (message === 'INVITE_INVALID') setError(text.claimInvalid);
          else setError(text.claimInvalid);
        },
      },
    );
  };

  return (
    <Screen style={{ gap: spacing[4] }}>
      <View className="flex-row items-center" style={{ minHeight: layout.iconButton, gap: 12 }}>
        <PressableScale
          accessibilityLabel={text.back}
          onPress={goBack}
          style={{
            width: layout.iconButton,
            height: layout.iconButton,
            borderRadius: layout.iconButton / 2,
            backgroundColor: colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
            ...shadow.icon,
          }}
        >
          <View style={mirrorStyle()}>
            <ChevronLeft color={colors.ink} size={18} strokeWidth={1.75} />
          </View>
        </PressableScale>
        <Text style={{ flex: 1 }} variant="title">
          {text.claimTitle}
        </Text>
      </View>

      {transfer.isPending ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
      ) : invalid ? (
        <View
          style={{
            backgroundColor: colors.heartSoft,
            borderRadius: 18,
            padding: spacing[4],
            gap: 8,
          }}
        >
          <Text style={{ color: colors.heart }} variant="button">
            {request?.status === 'expired' ? text.claimExpired : text.claimInvalid}
          </Text>
        </View>
      ) : (
        <>
          <Text tone="muted" variant="body">
            {text.claimBody}
          </Text>
          <Input
            keyboardType="number-pad"
            label={text.otp}
            onChangeText={setOtp}
            value={otp}
          />
          <Input
            autoCapitalize="none"
            label={text.password}
            message={error ?? undefined}
            onChangeText={setPassword}
            optional
            optionalLabel={text.passwordHint}
            secureTextEntry
            state={error ? 'error' : 'default'}
            value={password}
          />
          <Button
            disabled={otp.trim().length < 4 || password.length < 8 || claim.isPending}
            fill
            label={text.claimCta}
            onPress={onClaim}
          />
        </>
      )}
    </Screen>
  );
}
