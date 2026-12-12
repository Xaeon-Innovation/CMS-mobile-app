import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button, Input, Screen, Text } from '@/components/ui';
import { patientSignup } from '@/features/auth/api';
import { ApiError } from '@/lib/api-client';
import { isApiConfigured } from '@/lib/api-config';
import { useAuthStore } from '@/stores/auth-store';
import { useToastStore } from '@/stores/toast-store';
import { spacing } from '@/theme/tokens';

export function SignupScreen() {
  const setPatientSession = useAuthStore((s) => s.setPatientSession);
  const showToast = useToastStore((s) => s.show);
  const configured = isApiConfigured();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);

  const onSubmit = async () => {
    if (!configured) {
      showToast('Set EXPO_PUBLIC_API_URL to connect to CMS');
      return;
    }
    if (!name.trim() || !phone.trim() || !nationalId.trim() || !password) {
      showToast('Please fill all required fields');
      return;
    }
    if (password.length < 8) {
      showToast('Password must be at least 8 characters');
      return;
    }

    setPending(true);
    try {
      const result = await patientSignup({
        name: name.trim(),
        phone: phone.trim(),
        nationalId: nationalId.trim(),
        password,
      });
      await setPatientSession({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        patient: result.patient,
      });
      router.replace('/');
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'Registration failed. Try again.';
      showToast(message);
    } finally {
      setPending(false);
    }
  };

  return (
    <Screen>
      <View style={{ gap: spacing[4], paddingTop: spacing[6] }}>
        <Text variant="display" tone="ink">
          Create account
        </Text>
        <Text tone="muted" variant="body">
          Register as a patient to book appointments through Mobadra.
        </Text>

        <Input label="Full name" value={name} onChangeText={setName} autoCapitalize="words" />
        <Input
          label="Phone"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          autoCapitalize="none"
        />
        <Input
          label="Emirates ID / National ID"
          value={nationalId}
          onChangeText={setNationalId}
          autoCapitalize="characters"
        />
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          message="At least 8 characters"
        />

        <Button
          label={pending ? 'Creating…' : 'Create account'}
          onPress={() => void onSubmit()}
          disabled={pending}
          fill
        />

        <Pressable onPress={() => router.back()}>
          <Text tone="primary" variant="body" style={{ textAlign: 'center' }}>
            Already have an account? Sign in
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}
