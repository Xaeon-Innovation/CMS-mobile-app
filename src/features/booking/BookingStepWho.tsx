import { Plus, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, TextInput, useWindowDimensions, View } from 'react-native';
import { Avatar, BottomSheet, Button, PressableScale, Text } from '@/components/ui';
import { AddFamilyMemberSheet } from '@/features/booking/AddFamilyMemberSheet';
import { BookingStickyCta } from '@/features/booking/BookingStickyCta';
import { useBookingCopy } from '@/features/booking/copy';
import { countOffersForSpecialty } from '@/features/booking/fixtures';
import { hospitalMonogram } from '@/features/booking/format';
import { pushBookingStep } from '@/features/booking/navigate';
import {
  useBookingMembersQuery,
  useHospitalsQuery,
  useSpecialtiesQuery,
} from '@/features/booking/queries';
import { specialtyIcons } from '@/features/booking/specialty-icons';
import type { BookingSpecialty } from '@/features/booking/types';
import { useBookingStore } from '@/stores/booking-store';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

const GRID_PREVIEW = 8;
const SPECIALTY_COLS = 4;
const SPECIALTY_GAP = 10;

export function BookingStepWho() {
  const text = useBookingCopy();
  const membersQuery = useBookingMembersQuery();
  const specialtiesQuery = useSpecialtiesQuery();
  const memberId = useBookingStore((s) => s.memberId);
  const specialtyId = useBookingStore((s) => s.specialtyId);
  const hospitalId = useBookingStore((s) => s.hospitalId);
  const offerId = useBookingStore((s) => s.offerId);
  const specialtyLabel = useBookingStore((s) => s.specialtyLabel);
  const sessionMembers = useBookingStore((s) => s.sessionMembers);
  const setMember = useBookingStore((s) => s.setMember);
  const setSpecialty = useBookingStore((s) => s.setSpecialty);
  const setHospital = useBookingStore((s) => s.setHospital);

  const hospitalsQuery = useHospitalsQuery(specialtyId);
  const [addOpen, setAddOpen] = useState(false);
  const [allOpen, setAllOpen] = useState(false);
  const [query, setQuery] = useState('');

  const members = useMemo(() => {
    const base = membersQuery.data ?? [];
    const ids = new Set(base.map((m) => m.id));
    return [...base, ...sessionMembers.filter((m) => !ids.has(m.id))];
  }, [membersQuery.data, sessionMembers]);

  const { width: windowWidth } = useWindowDimensions();
  const specialtyTileWidth =
    (windowWidth - spacing.screen * 2 - SPECIALTY_GAP * (SPECIALTY_COLS - 1)) / SPECIALTY_COLS;

  const specialties = specialtiesQuery.data ?? [];
  const preview = specialties.slice(0, GRID_PREVIEW);
  const hospitals = hospitalsQuery.data ?? [];
  const canContinue = Boolean(memberId && specialtyId && hospitalId);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return specialties;
    return specialties.filter((item) => item.label.toLowerCase().includes(q));
  }, [query, specialties]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.screen,
          paddingBottom: 120,
          gap: 22,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: 12 }}>
          <Text variant="title">{text.whoFor}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
            {members.map((member) => {
              const selected = member.id === memberId;
              return (
                <PressableScale
                  key={member.id}
                  accessibilityLabel={member.firstName}
                  onPress={() => setMember(member)}
                  style={{ alignItems: 'center', gap: 6, width: 72 }}
                >
                  <View
                    style={{
                      padding: 2.5,
                      borderRadius: 999,
                      borderWidth: 2.5,
                      borderColor: selected ? colors.primary : 'transparent',
                    }}
                  >
                    <Avatar name={member.name} size={56} />
                  </View>
                  <Text tone={selected ? 'ink' : 'muted'} variant="labelSm">
                    {member.isYou ? text.me : member.firstName}
                  </Text>
                </PressableScale>
              );
            })}
            <PressableScale
              accessibilityLabel={text.add}
              onPress={() => setAddOpen(true)}
              style={{ alignItems: 'center', gap: 6, width: 72 }}
            >
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  borderWidth: 1.5,
                  borderStyle: 'dashed',
                  borderColor: colors.faint,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: 2.5,
                }}
              >
                <Plus color={colors.muted} size={22} strokeWidth={1.75} />
              </View>
              <Text tone="muted" variant="labelSm">
                {text.add}
              </Text>
            </PressableScale>
          </ScrollView>
        </View>

        <View style={{ gap: 12 }}>
          <View className="flex-row items-center justify-between">
            <Text variant="title">{text.specialty}</Text>
            <PressableScale onPress={() => setAllOpen(true)}>
              <Text tone="primary" variant="label">
                {text.allCount(specialties.length || 18)}
              </Text>
            </PressableScale>
          </View>
          <View className="flex-row flex-wrap" style={{ gap: SPECIALTY_GAP }}>
            {preview.map((specialty) => (
              <SpecialtyTile
                key={specialty.id}
                onPress={() => setSpecialty(specialty.id, specialty.label)}
                selected={specialty.id === specialtyId}
                specialty={specialty}
                width={specialtyTileWidth}
              />
            ))}
          </View>
        </View>

        <View style={{ gap: 12 }}>
          <View style={{ gap: 4 }}>
            <Text variant="title">{text.partnerHospital}</Text>
            {specialtyId && specialtyLabel ? (
              <Text tone="muted" variant="labelSm">
                {text.offerCount(countOffersForSpecialty(specialtyId), specialtyLabel)}
              </Text>
            ) : null}
          </View>
          {hospitals.map((hospital) => {
            const selected = hospital.id === hospitalId;
            return (
              <PressableScale
                key={hospital.id}
                accessibilityLabel={hospital.name}
                onPress={() => setHospital(hospital.id, hospital.name, hospital.monogramColor)}
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: radius.card,
                  padding: 14,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  borderWidth: selected ? 1.5 : 1,
                  borderColor: selected ? colors.primary : colors.line,
                  ...shadow.card,
                }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: hospital.monogramColor,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text tone="white" variant="label">
                    {hospitalMonogram(hospital.name)}
                  </Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <View className="flex-row items-center" style={{ gap: 8 }}>
                    <Text variant="title" style={{ flexShrink: 1 }}>
                      {hospital.name}
                    </Text>
                    {offerId ? (
                      <View
                        style={{
                          backgroundColor: colors.goldSoft,
                          paddingHorizontal: 8,
                          paddingVertical: 3,
                          borderRadius: radius.pill,
                        }}
                      >
                        <Text tone="gold" variant="labelSm">
                          {text.offerApplied}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text tone="muted" variant="labelSm">
                    {hospital.area} · {hospital.distanceKm} km · ★ {hospital.rating.toFixed(1)}
                  </Text>
                </View>
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    borderWidth: 2,
                    borderColor: selected ? colors.primary : colors.line,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {selected ? (
                    <View
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 6,
                        backgroundColor: colors.primary,
                      }}
                    />
                  ) : null}
                </View>
              </PressableScale>
            );
          })}
        </View>
      </ScrollView>

      <BookingStickyCta>
        <Button
          disabled={!canContinue}
          fill
          label={text.continue}
          onPress={() => pushBookingStep('datetime')}
        />
      </BookingStickyCta>

      <AddFamilyMemberSheet visible={addOpen} onClose={() => setAddOpen(false)} />

      <BottomSheet onClose={() => setAllOpen(false)} title={text.specialty} visible={allOpen}>
        <View style={{ gap: 12, paddingBottom: 12 }}>
          <View
            style={{
              height: 48,
              borderRadius: radius.input,
              backgroundColor: colors.surface2,
              paddingHorizontal: 14,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <Search color={colors.muted} size={18} strokeWidth={1.75} />
            <TextInput
              onChangeText={setQuery}
              placeholder={text.searchSpecialties}
              placeholderTextColor={colors.faint}
              style={{ flex: 1, color: colors.ink, fontSize: 15 }}
              value={query}
            />
          </View>
          <ScrollView style={{ maxHeight: 360 }} contentContainerStyle={{ gap: 8 }}>
            {filtered.map((specialty) => (
              <PressableScale
                key={specialty.id}
                onPress={() => {
                  setSpecialty(specialty.id, specialty.label);
                  setAllOpen(false);
                  setQuery('');
                }}
                style={{
                  padding: 12,
                  borderRadius: 16,
                  backgroundColor: specialty.id === specialtyId ? colors.primarySoft : colors.surface,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <SpecialtyIconBox selected={specialty.id === specialtyId} specialty={specialty} />
                <Text variant="body">{specialty.label}</Text>
              </PressableScale>
            ))}
          </ScrollView>
        </View>
      </BottomSheet>
    </View>
  );
}

function SpecialtyTile({
  specialty,
  selected,
  onPress,
  width,
}: {
  specialty: BookingSpecialty;
  selected: boolean;
  onPress: () => void;
  width: number;
}) {
  return (
    <PressableScale
      accessibilityLabel={specialty.label}
      containerStyle={{ width }}
      onPress={onPress}
      style={{
        width: '100%',
        backgroundColor: colors.surface,
        borderRadius: 18,
        paddingVertical: 12,
        paddingHorizontal: 6,
        alignItems: 'center',
        gap: 8,
        borderWidth: selected ? 1.5 : 0,
        borderColor: selected ? colors.primary : 'transparent',
        ...shadow.card,
      }}
    >
      <SpecialtyIconBox selected={selected} specialty={specialty} />
      <Text
        numberOfLines={2}
        style={{ textAlign: 'center', fontSize: 11.5, lineHeight: 14, alignSelf: 'stretch' }}
        tone={selected ? 'ink' : 'muted'}
        variant="labelSm"
      >
        {specialty.label}
      </Text>
    </PressableScale>
  );
}

function SpecialtyIconBox({
  specialty,
  selected,
}: {
  specialty: BookingSpecialty;
  selected: boolean;
}) {
  const Icon = specialtyIcons[specialty.iconKey] ?? specialtyIcons.gp;
  return (
    <View
      style={{
        width: 38,
        height: 38,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: selected ? colors.primary : colors.primarySoft,
      }}
    >
      <Icon color={selected ? colors.white : colors.primary} size={18} strokeWidth={1.75} />
    </View>
  );
}
