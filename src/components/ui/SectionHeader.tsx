import { ChevronRight } from 'lucide-react-native';
import { View } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useStrings } from '@/i18n/strings';
import { mirrorStyle } from '@/lib/direction';
import { colors, layout } from '@/theme/tokens';

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
  onSeeAll?: () => void;
};

export function SectionHeader({ title, actionLabel, onSeeAll }: SectionHeaderProps) {
  const copy = useStrings();
  const label = actionLabel ?? copy.seeAll;

  return (
    <View className="flex-row items-center justify-between" style={{ minHeight: layout.touch }}>
      <Text variant="title">{title}</Text>
      {onSeeAll ? (
        <PressableScale
          accessibilityLabel={label}
          accessibilityRole="link"
          onPress={onSeeAll}
          style={{ minHeight: layout.touch, justifyContent: 'center', paddingStart: 8 }}
        >
          <View className="flex-row items-center" style={{ gap: 4 }}>
            <Text tone="primary" variant="label">
              {label}
            </Text>
            <View style={mirrorStyle()}>
              <ChevronRight color={colors.primary} size={16} strokeWidth={2} />
            </View>
          </View>
        </PressableScale>
      ) : null}
    </View>
  );
}
