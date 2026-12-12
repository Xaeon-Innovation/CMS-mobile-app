import { router } from 'expo-router';
import { View } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useHomeCopy } from '@/features/home/copy';
import { spacing } from '@/theme/tokens';

export function DestinationScreen({ title, lines = [] }: { title: string; lines?: string[] }) {
  const text = useHomeCopy();

  return (
    <Screen style={{ paddingBottom: 32 }}>
      <PressableScale
        accessibilityLabel={text.back}
        onPress={() => router.back()}
        style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}
      >
        <Text tone="primary" variant="label">
          {text.back}
        </Text>
      </PressableScale>
      <Text style={{ marginTop: 8 }} variant="display">
        {title}
      </Text>
      <View style={{ marginTop: spacing.section, gap: 8 }}>
        {lines.filter(Boolean).map((line) => (
          <Text key={line} tone="muted" variant="body">
            {line}
          </Text>
        ))}
      </View>
    </Screen>
  );
}
