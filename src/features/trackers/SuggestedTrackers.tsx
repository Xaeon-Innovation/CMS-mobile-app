import { View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { Toggle } from '@/components/ui/Toggle';
import { useTrackersCopy } from '@/features/trackers/copy';
import type { SuggestedTracker, SuggestedTrackerId } from '@/features/trackers/types';
import { colors, radius } from '@/theme/tokens';

export function SuggestedTrackers({
  items,
  onToggle,
}: {
  items: SuggestedTracker[];
  onToggle: (id: SuggestedTrackerId, enabled: boolean) => void;
}) {
  const text = useTrackersCopy();

  const copyFor = (id: SuggestedTrackerId) => {
    if (id === 'medication') return { title: text.medication, body: text.medicationBody };
    if (id === 'bloodSugar') return { title: text.bloodSugar, body: text.bloodSugarBody };
    return { title: text.mood, body: text.moodBody };
  };

  return (
    <View style={{ gap: 12 }}>
      <Text variant="title">{text.suggested}</Text>
      {items.map((item) => {
        const labels = copyFor(item.id);
        return (
          <View
            key={item.id}
            style={{
              borderWidth: 1.5,
              borderStyle: 'dashed',
              borderColor: colors.line,
              borderRadius: radius.card,
              padding: 14,
              gap: 8,
              backgroundColor: colors.surface,
            }}
          >
            <View className="flex-row items-center justify-between" style={{ gap: 12 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text variant="title">{labels.title}</Text>
                <Text tone="muted" variant="bodySm">
                  {labels.body}
                </Text>
                {item.enabled ? (
                  <Text tone="primary" variant="labelSm">
                    {text.enabledOnHome}
                  </Text>
                ) : null}
              </View>
              <Toggle
                accessibilityLabel={labels.title}
                onValueChange={(enabled) => onToggle(item.id, enabled)}
                value={item.enabled}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}
