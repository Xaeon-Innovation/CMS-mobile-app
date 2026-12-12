import { useQuery } from '@tanstack/react-query';
import { router, type Href } from 'expo-router';
import { View } from 'react-native';

import { Button, Screen, Text } from '@/components/ui';
import { fetchStaffTodaySummary } from '@/features/staff/api';
import { useAuthStore } from '@/stores/auth-store';
import { colors, radius, spacing } from '@/theme/tokens';

function roleLabel(role: string | null) {
  if (!role) return 'Staff';
  return role
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function StaffHomeScreen() {
  const employee = useAuthStore((s) => s.employee);
  const primaryRole = useAuthStore((s) => s.primaryStaffRole());
  const logout = useAuthStore((s) => s.logout);

  const summary = useQuery({
    queryKey: ['staff', 'summary'],
    queryFn: fetchStaffTodaySummary,
  });

  return (
    <Screen>
      <View style={{ gap: spacing[4], paddingTop: spacing[4] }}>
        <View style={{ gap: 6 }}>
          <Text tone="muted" variant="label">
            {roleLabel(primaryRole)}
          </Text>
          <Text variant="display" tone="ink">
            {employee?.name || 'Staff'}
          </Text>
          <Text tone="muted" variant="body">
            Light mobile view. Use the web CMS for full tools.
          </Text>
        </View>

        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: radius.card,
            padding: spacing[4],
            gap: spacing[3],
          }}
        >
          <Text variant="title" tone="ink">
            Today
          </Text>
          {summary.isLoading ? (
            <Text tone="muted">Loading…</Text>
          ) : summary.isError ? (
            <Text tone="muted">Could not load summary. Check permissions.</Text>
          ) : (
            <View style={{ flexDirection: 'row', gap: spacing[3] }}>
              <Stat label="Leads today" value={summary.data?.leadsToday ?? 0} />
              <Stat label="Scheduled" value={summary.data?.scheduled ?? 0} />
              <Stat label="Hospital pending" value={summary.data?.pendingHospital ?? 0} />
            </View>
          )}
        </View>

        <Button label="Mobile leads" fill onPress={() => router.push('/staff/leads' as Href)} />
        <Button
          label="Sign out"
          variant="soft"
          fill
          onPress={() => {
            void logout().then(() => router.replace('/auth/login' as Href));
          }}
        />
      </View>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={{ flex: 1, gap: 4 }}>
      <Text variant="numeralSm" tone="primary">
        {value}
      </Text>
      <Text variant="labelSm" tone="muted">
        {label}
      </Text>
    </View>
  );
}
