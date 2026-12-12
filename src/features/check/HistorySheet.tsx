import { ClipboardList } from 'lucide-react-native';
import { ScrollView, useWindowDimensions, View } from 'react-native';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { EmptyState } from '@/components/ui/EmptyState';
import { Text } from '@/components/ui/Text';
import { getSpecialtyById } from '@/features/booking/fixtures';
import { useCheckCopy } from '@/features/check/copy';
import { formatAssessmentDate, urgencyColor, urgencyLabel } from '@/features/check/format';
import { useAssessmentHistoryQuery } from '@/features/check/queries';
import type { AssessmentHistoryItem } from '@/features/check/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

type HistorySheetProps = {
  visible: boolean;
  onClose: () => void;
  memberId?: string;
};

function HistoryRow({ item }: { item: AssessmentHistoryItem }) {
  const text = useCheckCopy();
  const locale = useLocaleStore((s) => s.locale);
  const specialty = getSpecialtyById(item.specialtyId);

  return (
    <View
      style={{
        backgroundColor: colors.surface2,
        borderRadius: radius.card,
        padding: spacing[4],
        gap: 6,
        ...shadow.card,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        <Text style={{ flex: 1 }} variant="title">
          {item.summary}
        </Text>
        <Text style={{ color: urgencyColor(item.urgency) }} variant="labelSm">
          {urgencyLabel(item.urgency, text)}
        </Text>
      </View>
      <Text tone="muted" variant="labelSm">
        {item.memberName} · {specialty?.label ?? item.specialtyId}
      </Text>
      <Text tone="faint" variant="labelSm">
        {formatAssessmentDate(item.createdAt, locale)}
      </Text>
    </View>
  );
}

export function HistorySheet({ visible, onClose, memberId }: HistorySheetProps) {
  const text = useCheckCopy();
  const { height } = useWindowDimensions();
  const historyQuery = useAssessmentHistoryQuery(memberId);
  const items = historyQuery.data ?? [];

  return (
    <BottomSheet onClose={onClose} title={text.history} visible={visible}>
      <ScrollView
        contentContainerStyle={{ gap: 12, paddingBottom: 8, minHeight: 160 }}
        showsVerticalScrollIndicator={false}
        style={{ maxHeight: height * 0.55 }}
      >
        {items.length === 0 ? (
          <EmptyState body={text.historyEmptyBody} icon={ClipboardList} title={text.historyEmpty} />
        ) : (
          items.map((item) => <HistoryRow key={item.id} item={item} />)
        )}
      </ScrollView>
    </BottomSheet>
  );
}
