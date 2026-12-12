import { useState } from 'react';
import { View } from 'react-native';

import { BottomSheet, Button, Input, PressableScale, Text } from '@/components/ui';
import { useBookingCopy } from '@/features/booking/copy';
import type { VisitRelation } from '@/features/visits/types';
import { track } from '@/lib/analytics';
import { useBookingStore } from '@/stores/booking-store';
import { useQueryClient } from '@tanstack/react-query';
import { colors, radius } from '@/theme/tokens';

const relations: VisitRelation[] = ['daughter', 'son', 'partner', 'parent'];

type AddFamilyMemberSheetProps = {
  visible: boolean;
  onClose: () => void;
};

export function AddFamilyMemberSheet({ visible, onClose }: AddFamilyMemberSheetProps) {
  const text = useBookingCopy();
  const applyNewMember = useBookingStore((s) => s.applyNewMember);
  const client = useQueryClient();
  const [name, setName] = useState('');
  const [relation, setRelation] = useState<VisitRelation>('daughter');

  const labels: Record<VisitRelation, string> = {
    you: text.me,
    daughter: text.daughter,
    son: text.son,
    partner: text.partner,
    parent: text.parent,
    spouse: text.partner,
    sibling: text.partner,
    other: text.partner,
  };

  return (
    <BottomSheet onClose={onClose} title={text.addFamily} visible={visible}>
      <View style={{ gap: 14, paddingBottom: 8 }}>
        <Input label={text.memberName} onChangeText={setName} value={name} />
        <View style={{ gap: 8 }}>
          <Text tone="muted" variant="label">
            {text.relation}
          </Text>
          <View className="flex-row flex-wrap" style={{ gap: 8 }}>
            {relations.map((item) => {
              const selected = item === relation;
              return (
                <PressableScale
                  key={item}
                  onPress={() => setRelation(item)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderRadius: radius.pill,
                    backgroundColor: selected ? colors.primary : colors.surface2,
                  }}
                >
                  <Text tone={selected ? 'white' : 'ink'} variant="label">
                    {labels[item]}
                  </Text>
                </PressableScale>
              );
            })}
          </View>
        </View>
        <Button
          disabled={!name.trim()}
          fill
          label={text.saveMember}
          onPress={() => {
            applyNewMember({ name: name.trim(), relation });
            track('member_added', { relation, source: 'booking' });
            void client.invalidateQueries({ queryKey: ['booking', 'members'] });
            setName('');
            setRelation('daughter');
            onClose();
          }}
        />
      </View>
    </BottomSheet>
  );
}
