import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button, Input, Screen, Text } from '@/components/ui';
import { employeeLogin, patientLogin, toEmployeeSummary } from '@/features/auth/api';
import { ApiError } from '@/lib/api-client';
import { isApiConfigured } from '@/lib/api-config';
import { useAuthStore } from '@/stores/auth-store';
import { useToastStore } from '@/stores/toast-store';
import { colors, spacing } from '@/theme/tokens';

type Mode = 'patient' | 'staff';

export function LoginScreen() {
  const setPatientSession = useAuthStore((s) => s.setPatientSession);
  const setEmployeeSession = useAuthStore((s) => s.setEmployeeSession);
  const showToast = useToastStore((s) => s.show);

  const [mode, setMode] = useState<Mode>('patient');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);

  const configured = isApiConfigured();

  const onSubmit = async () => {
    if (!configured) {
      showToast('Set EXPO_PUBLIC_API_URL to connect to CMS');
      return;
    }
    if (!phone.trim() || !password) {
      showToast('Phone and password are required');
      return;
    }

    setPending(true);
    try {
      if (mode === 'patient') {
        const result = await patientLogin(phone.trim(), password);
        await setPatientSession({
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
          patient: result.patient,
        });
        router.replace('/');
      } else {
        const result = await employeeLogin(phone.trim(), password);
        await setEmployeeSession({
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
          employee: toEmployeeSummary(result.user),
        });
        router.replace('/staff' as Href);
      }
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'Login failed. Check your credentials.';
      showToast(message);
    } finally {
      setPending(false);
    }
  };

  return (
    <Screen>
      <View style={{ gap: spacing[4], paddingTop: spacing[6] }}>
        <Text variant="display" tone="ink">
          Mobadra
        </Text>
        <Text tone="muted" variant="body">
          {mode === 'patient'
            ? 'Sign in to book visits and manage your family.'
            : 'Staff sign-in for coordinators, team leaders, and admins.'}
        </Text>

        <View
          style={{
            flexDirection: 'row',
            backgroundColor: colors.primarySoft,
            borderRadius: 999,
            padding: 4,
            gap: 4,
          }}
        >
          {(['patient', 'staff'] as const).map((item) => {
            const active = mode === item;
            return (
              <Pressable
                key={item}
                onPress={() => setMode(item)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 999,
                  backgroundColor: active ? colors.primary : 'transparent',
                  alignItems: 'center',
                }}
              >
                <Text tone={active ? 'white' : 'primary'} variant="label">
                  {item === 'patient' ? 'Patient' : 'Staff'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Input
          label="Phone"
          value={phone}
          onChangeText={setPhone}
          placeholder="05xxxxxxxx"
          keyboardType="phone-pad"
          autoCapitalize="none"
        />
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry
          autoCapitalize="none"
        />

        <Button
          label={pending ? 'Signing in…' : 'Sign in'}
          onPress={() => void onSubmit()}
          disabled={pending}
          fill
        />

        {mode === 'patient' ? (
          <Pressable onPress={() => router.push('/auth/signup' as Href)}>
            <Text tone="primary" variant="body" style={{ textAlign: 'center' }}>
              Create a patient account
            </Text>
          </Pressable>
        ) : null}

        {!configured ? (
          <Text tone="muted" variant="bodySm" style={{ textAlign: 'center' }}>
            Demo mode: API URL not set. Fixtures will be used for browsing.
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}
