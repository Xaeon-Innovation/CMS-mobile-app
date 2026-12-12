import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { ChipGroup } from '@/components/ui/ChipGroup';
import { Input } from '@/components/ui/Input';
import { Text } from '@/components/ui/Text';
import { useTrackersCopy } from '@/features/trackers/copy';
import type { HydrationData, SuggestedTracker } from '@/features/trackers/types';

export function HydrationSettingsSheet({
  visible,
  onClose,
  data,
  onSave,
}: {
  visible: boolean;
  onClose: () => void;
  data: HydrationData;
  onSave: (goalMl: number, reminderIntervalHours: number) => void;
}) {
  const text = useTrackersCopy();
  const [goalLiters, setGoalLiters] = useState(String(data.goalMl / 1000));
  const [interval, setIntervalHours] = useState(String(data.reminderIntervalHours));

  useEffect(() => {
    if (!visible) return;
    setGoalLiters(String(data.goalMl / 1000));
    setIntervalHours(String(data.reminderIntervalHours));
  }, [data.goalMl, data.reminderIntervalHours, visible]);

  return (
    <BottomSheet onClose={onClose} title={text.waterSettings} visible={visible}>
      <View style={{ gap: 14 }}>
        <Input label={text.dailyGoal} onChangeText={setGoalLiters} value={goalLiters} />
        <Input label={text.reminderInterval} onChangeText={setIntervalHours} value={interval} />
        <Button
          label={text.save}
          onPress={() => {
            const goal = Math.max(0.5, Number(goalLiters) || 2.5) * 1000;
            const hours = Math.max(1, Number(interval) || 2);
            onSave(Math.round(goal), hours);
            onClose();
          }}
        />
      </View>
    </BottomSheet>
  );
}

export function HealthPermissionSheet({
  visible,
  onClose,
  onAllow,
}: {
  visible: boolean;
  onClose: () => void;
  onAllow: () => void;
}) {
  const text = useTrackersCopy();
  return (
    <BottomSheet onClose={onClose} title={text.healthTitle} visible={visible}>
      <View style={{ gap: 14 }}>
        <Text tone="muted" variant="body">
          {text.healthBody}
        </Text>
        <Button
          label={text.allowHealth}
          onPress={() => {
            onAllow();
            onClose();
          }}
        />
        <Button label={text.notNow} onPress={onClose} variant="soft" />
      </View>
    </BottomSheet>
  );
}

export function BloodPressureSheet({
  visible,
  onClose,
  initialSystolic,
  initialDiastolic,
  onSave,
}: {
  visible: boolean;
  onClose: () => void;
  initialSystolic?: number | null;
  initialDiastolic?: number | null;
  onSave: (systolic: number, diastolic: number) => void;
}) {
  const text = useTrackersCopy();
  const [systolic, setSystolic] = useState(String(initialSystolic ?? 120));
  const [diastolic, setDiastolic] = useState(String(initialDiastolic ?? 80));

  useEffect(() => {
    if (!visible) return;
    setSystolic(String(initialSystolic ?? 120));
    setDiastolic(String(initialDiastolic ?? 80));
  }, [initialDiastolic, initialSystolic, visible]);

  return (
    <BottomSheet onClose={onClose} title={text.bloodPressure} visible={visible}>
      <View style={{ gap: 14 }}>
        <Input label={text.systolic} onChangeText={setSystolic} value={systolic} />
        <Input label={text.diastolic} onChangeText={setDiastolic} value={diastolic} />
        <Button
          label={text.saveEntry}
          onPress={() => {
            onSave(Number(systolic) || 0, Number(diastolic) || 0);
            onClose();
          }}
        />
      </View>
    </BottomSheet>
  );
}

export function WeightSheet({
  visible,
  onClose,
  initialKg,
  onSave,
}: {
  visible: boolean;
  onClose: () => void;
  initialKg: number | null;
  onSave: (kg: number) => void;
}) {
  const text = useTrackersCopy();
  const [weight, setWeight] = useState(() => (initialKg != null ? String(initialKg) : ''));

  useEffect(() => {
    if (!visible) return;
    setWeight(initialKg != null ? String(initialKg) : '');
  }, [initialKg, visible]);

  return (
    <BottomSheet onClose={onClose} title={text.weight} visible={visible}>
      <View style={{ gap: 14 }}>
        <Input label={text.weightKg} onChangeText={setWeight} value={weight} />
        <Button
          label={text.saveEntry}
          onPress={() => {
            onSave(Number(weight) || 0);
            onClose();
          }}
        />
      </View>
    </BottomSheet>
  );
}

export function AddTrackerSheet({
  visible,
  onClose,
  suggested,
  onEnable,
}: {
  visible: boolean;
  onClose: () => void;
  suggested: SuggestedTracker[];
  onEnable: (id: SuggestedTracker['id']) => void;
}) {
  const text = useTrackersCopy();
  const disabled = suggested.filter((item) => !item.enabled);

  return (
    <BottomSheet onClose={onClose} title={text.addTracker} visible={visible}>
      <ScrollView contentContainerStyle={{ gap: 10 }}>
        {disabled.length === 0 ? (
          <Text tone="muted" variant="body">
            {text.enabledOnHome}
          </Text>
        ) : (
          disabled.map((item) => {
            const label =
              item.id === 'medication' ? text.medication : item.id === 'bloodSugar' ? text.bloodSugar : text.mood;
            return (
              <Button
                key={item.id}
                label={label}
                onPress={() => {
                  onEnable(item.id);
                  onClose();
                }}
                variant="soft"
              />
            );
          })
        )}
      </ScrollView>
    </BottomSheet>
  );
}

export function MemberSwitcherSheet({
  visible,
  onClose,
  members,
  selectedId,
  onSelect,
}: {
  visible: boolean;
  onClose: () => void;
  members: { id: string; firstName: string; relation: string }[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const text = useTrackersCopy();
  const relationLabel = (relation: string) => {
    if (relation === 'you') return text.you;
    if (relation === 'daughter') return text.daughter;
    if (relation === 'son') return text.son;
    if (relation === 'partner') return text.partner;
    return text.parent;
  };

  return (
    <BottomSheet onClose={onClose} title={text.member} visible={visible}>
      <ChipGroup
        onChange={(value) => {
          onSelect(value);
          onClose();
        }}
        options={members.map((member) => ({
          value: member.id,
          label: `${member.firstName} · ${relationLabel(member.relation)}`,
        }))}
        value={selectedId}
      />
    </BottomSheet>
  );
}
