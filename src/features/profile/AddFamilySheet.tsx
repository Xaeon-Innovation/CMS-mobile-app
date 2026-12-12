import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { View } from 'react-native';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useProfileCopy } from '@/features/profile/copy';
import { addProfileFamilyMember } from '@/features/profile/fixtures';
import type { VisitRelation } from '@/features/visits/types';
import { colors, radius } from '@/theme/tokens';

const relations: Exclude<VisitRelation, 'you'>[] = ['daughter', 'son', 'partner', 'parent'];

type AddFamilySheetProps = {
  visible: boolean;
  onClose: () => void;
};

export function AddFamilySheet({ visible, onClose }: AddFamilySheetProps) {
  const text = useProfileCopy();
  const client = useQueryClient();
  const [name, setName] = useState('');
  const [relation, setRelation] = useState<Exclude<VisitRelation, 'you'>>('daughter');

  return (
    <BottomSheet onClose={onClose} title={text.familyMembers} visible={visible}>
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
                    {text.relations[item]}
                  </Text>
                </PressableScale>
              );
            })}
          </View>
        </View>
        <Button
          disabled={!name.trim()}
          fill
          label={text.add}
          onPress={() => {
            addProfileFamilyMember({ name: name.trim(), relation });
            void client.invalidateQueries({ queryKey: ['profile'] });
            setName('');
            setRelation('daughter');
            onClose();
          }}
        />
      </View>
    </BottomSheet>
  );
}
