import type { LucideIcon } from 'lucide-react-native';
import { AlertCircle } from 'lucide-react-native';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { colors } from '@/theme/tokens';

type ErrorStateProps = {
  icon?: LucideIcon;
  title?: string;
  body?: string;
  actionLabel?: string;
  onRetry: () => void;
};

export function ErrorState({
  icon: Icon = AlertCircle,
  title,
  body,
  actionLabel,
  onRetry,
}: ErrorStateProps) {
  const { t } = useTranslation();
  return (
    <View className="items-center" style={{ paddingVertical: 28, gap: 8 }}>
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: colors.heartSoft,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 4,
        }}
      >
        <Icon color={colors.heart} size={24} strokeWidth={1.75} />
      </View>
      <Text variant="title" style={{ textAlign: 'center' }}>
        {title ?? t('common.errorTitle')}
      </Text>
      <Text tone="muted" variant="body" style={{ textAlign: 'center' }}>
        {body ?? t('common.errorBody')}
      </Text>
      <View style={{ alignSelf: 'stretch', marginTop: 12 }}>
        <Button label={actionLabel ?? t('common.retry')} onPress={onRetry} size="md" variant="soft" />
      </View>
    </View>
  );
}
