import { Image, type ImageSource } from 'expo-image';
import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { colors } from '@/theme/tokens';

type EmptyStateProps = {
  icon?: LucideIcon;
  illustration?: ImageSource;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  icon: Icon,
  illustration,
  title,
  body,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View className="items-center" style={{ paddingVertical: 28, gap: 8, paddingHorizontal: 8 }}>
      {illustration ? (
        <Image
          accessibilityIgnoresInvertColors
          contentFit="contain"
          source={illustration}
          style={{ width: 120, height: 120, marginBottom: 4 }}
        />
      ) : Icon ? (
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 4,
          }}
        >
          <Icon color={colors.primary} size={24} strokeWidth={1.75} />
        </View>
      ) : null}
      <Text variant="title" style={{ textAlign: 'center' }}>
        {title}
      </Text>
      <Text tone="muted" variant="body" style={{ textAlign: 'center' }}>
        {body}
      </Text>
      {actionLabel && onAction ? (
        <View style={{ alignSelf: 'stretch', marginTop: 12 }}>
          <Button label={actionLabel} onPress={onAction} size="md" />
        </View>
      ) : null}
    </View>
  );
}
