import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { Toggle } from '@/components/ui/Toggle';
import { useOffersCopy } from '@/features/offers/copy';
import type { OfferFilters, OfferPriceRange } from '@/features/offers/types';
import { defaultOfferFilters } from '@/features/offers/types';
import { colors, layout, radius } from '@/theme/tokens';

type SpecialtyOption = { id: string; label: string };
type HospitalOption = { id: string; name: string };

export function OfferFilterSheet({
  visible,
  onClose,
  value,
  hospitals,
  specialties,
  onApply,
}: {
  visible: boolean;
  onClose: () => void;
  value: OfferFilters;
  hospitals: HospitalOption[];
  specialties: SpecialtyOption[];
  onApply: (next: OfferFilters) => void;
}) {
  const text = useOffersCopy();
  const { height } = useWindowDimensions();
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (visible) setDraft(value);
  }, [value, visible]);

  const priceOptions: { value: OfferPriceRange; label: string }[] = [
    { value: 'any', label: text.anyPrice },
    { value: 'free', label: text.free },
    { value: 'under200', label: text.under200 },
    { value: '200to400', label: text.from200 },
    { value: 'over400', label: text.over400 },
  ];

  return (
    <BottomSheet onClose={onClose} title={text.filter} visible={visible}>
      <ScrollView
        contentContainerStyle={{ gap: 18, paddingBottom: 8 }}
        showsVerticalScrollIndicator={false}
        style={{ maxHeight: height * 0.62 }}
      >
        <FilterSection title={text.hospitals}>
          <View className="flex-row" style={{ flexWrap: 'wrap', gap: 8 }}>
            {hospitals.map((hospital) => (
              <ChoiceChip
                key={hospital.id}
                label={hospital.name}
                selected={draft.hospitalIds.includes(hospital.id)}
                onPress={() =>
                  setDraft((current) => ({
                    ...current,
                    hospitalIds: toggleId(current.hospitalIds, hospital.id),
                  }))
                }
              />
            ))}
          </View>
        </FilterSection>

        <FilterSection title={text.specialties}>
          <View className="flex-row" style={{ flexWrap: 'wrap', gap: 8 }}>
            {specialties.map((specialty) => (
              <ChoiceChip
                key={specialty.id}
                label={specialty.label}
                selected={draft.specialtyIds.includes(specialty.id)}
                onPress={() =>
                  setDraft((current) => ({
                    ...current,
                    specialtyIds: toggleId(current.specialtyIds, specialty.id),
                  }))
                }
              />
            ))}
          </View>
        </FilterSection>

        <FilterSection title={text.priceRange}>
          <View className="flex-row" style={{ flexWrap: 'wrap', gap: 8 }}>
            {priceOptions.map((option) => (
              <ChoiceChip
                key={option.value}
                label={option.label}
                selected={draft.priceRange === option.value}
                onPress={() => setDraft((current) => ({ ...current, priceRange: option.value }))}
              />
            ))}
          </View>
        </FilterSection>

        <View className="flex-row items-center justify-between" style={{ minHeight: layout.touch }}>
          <Text variant="title">{text.endingSoon}</Text>
          <Toggle
            accessibilityLabel={text.endingSoon}
            onValueChange={(endingSoon) => setDraft((current) => ({ ...current, endingSoon }))}
            value={draft.endingSoon}
          />
        </View>

        <View className="flex-row" style={{ gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Button
              fill
              label={text.reset}
              onPress={() =>
                setDraft({
                  ...defaultOfferFilters,
                  query: value.query,
                  specialtyId: value.specialtyId,
                })
              }
              size="sm"
              variant="soft"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Button
              fill
              label={text.applyFilters}
              onPress={() => {
                onApply(draft);
                onClose();
              }}
              size="sm"
            />
          </View>
        </View>
      </ScrollView>
    </BottomSheet>
  );
}

function FilterSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <Text variant="title">{title}</Text>
      {children}
    </View>
  );
}

function ChoiceChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        minHeight: 36,
        paddingHorizontal: 14,
        borderRadius: radius.pill,
        backgroundColor: selected ? colors.deep : colors.surface2,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text tone={selected ? 'white' : 'ink'} variant="label">
        {label}
      </Text>
    </Pressable>
  );
}

function toggleId(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}
