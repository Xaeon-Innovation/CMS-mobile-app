import { BottomSheet } from '@/components/ui/BottomSheet';
import { ChipGroup } from '@/components/ui/ChipGroup';
import { relationLabel, useVisitsCopy } from '@/features/visits/copy';
import type { VisitMember } from '@/features/visits/types';

export function MemberFilterSheet({
  visible,
  onClose,
  members,
  value,
  onChange,
}: {
  visible: boolean;
  onClose: () => void;
  members: VisitMember[];
  value: string | 'all';
  onChange: (value: string | 'all') => void;
}) {
  const text = useVisitsCopy();
  const you = members.find((member) => member.isYou);

  const options = [
    { value: 'all', label: text.allFamily },
    ...(you ? [{ value: you.id, label: text.me }] : []),
    ...members
      .filter((member) => !member.isYou)
      .map((member) => ({
        value: member.id,
        label: `${member.firstName} · ${relationLabel(member.relation, text)}`,
      })),
  ];

  return (
    <BottomSheet onClose={onClose} title={text.filterMembers} visible={visible}>
      <ChipGroup
        onChange={(next) => {
          onChange(next as string | 'all');
          onClose();
        }}
        options={options}
        value={value}
      />
    </BottomSheet>
  );
}
