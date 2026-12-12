import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Button, Screen, Text } from '@/components/ui';
import { fetchStaffMobileLeads, type StaffLead } from '@/features/staff/api';
import { useAuthStore } from '@/stores/auth-store';
import { colors, radius, spacing } from '@/theme/tokens';

export function StaffLeadsScreen() {
  const role = useAuthStore((s) => s.primaryStaffRole());
  const leads = useQuery({
    queryKey: ['staff', 'leads'],
    queryFn: () => fetchStaffMobileLeads({ page: 1, limit: 40 }),
  });

  const subtitle =
    role === 'coordinator'
      ? 'Assigned / hospital-scoped mobile bookings'
      : role === 'team_leader'
        ? 'Team mobile leads (read-only)'
        : 'All mobile app bookings';

  return (
    <Screen>
      <View style={{ gap: spacing[3], paddingTop: spacing[2] }}>
        <Pressable onPress={() => router.back()}>
          <Text tone="primary" variant="label">
            ← Back
          </Text>
        </Pressable>
        <Text variant="display" tone="ink">
          Mobile leads
        </Text>
        <Text tone="muted" variant="body">
          {subtitle}. Manage on web for assign / convert / edit.
        </Text>

        {leads.isLoading ? <Text tone="muted">Loading…</Text> : null}
        {leads.isError ? (
          <Text tone="muted">Could not load leads. You may need page:mobile-leads access.</Text>
        ) : null}

        {(leads.data?.items ?? []).map((lead) => (
          <LeadCard key={lead.id} lead={lead} />
        ))}

        {!leads.isLoading && (leads.data?.items.length ?? 0) === 0 ? (
          <Text tone="muted">No mobile leads yet.</Text>
        ) : null}

        <Button label="Refresh" variant="soft" fill onPress={() => void leads.refetch()} />
      </View>
    </Screen>
  );
}

function LeadCard({ lead }: { lead: StaffLead }) {
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.card,
        padding: spacing[3],
        gap: 6,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        <Text variant="title" tone="ink" style={{ flex: 1 }}>
          {lead.patientName}
        </Text>
        <Text variant="labelSm" tone="primary">
          {lead.status}
        </Text>
      </View>
      <Text tone="muted" variant="bodySm">
        {lead.specialty} · {lead.hospital}
      </Text>
      <Text tone="muted" variant="bodySm">
        {lead.phoneNumber}
        {lead.scheduledDate
          ? ` · ${new Date(lead.scheduledDate).toLocaleString()}`
          : ''}
      </Text>
      {lead.hospitalPending ? (
        <Text tone="gold" variant="labelSm">
          Hospital pending assignment
        </Text>
      ) : null}
    </View>
  );
}
