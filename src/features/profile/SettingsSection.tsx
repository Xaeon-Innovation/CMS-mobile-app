import type { LucideIcon } from 'lucide-react-native';
import { Bell, CircleHelp, Languages, LogOut, Shield } from 'lucide-react-native';
import { View } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useProfileCopy } from '@/features/profile/copy';
import type { Locale } from '@/stores/locale-store';
import { colors, shadow, spacing } from '@/theme/tokens';

type SettingsSectionProps = {
  locale: Locale;
  onLanguage: () => void;
  onNotifications: () => void;
  onPrivacy: () => void;
  onHelp: () => void;
  onLogOut: () => void;
};

type Row = {
  key: string;
  icon: LucideIcon;
  label: string;
  value?: string;
  tone?: 'ink' | 'heart';
  onPress: () => void;
};

export function SettingsSection({
  locale,
  onLanguage,
  onNotifications,
  onPrivacy,
  onHelp,
  onLogOut,
}: SettingsSectionProps) {
  const text = useProfileCopy();

  const rows: Row[] = [
    {
      key: 'language',
      icon: Languages,
      label: text.language,
      value: locale === 'ar' ? text.arabic : text.english,
      onPress: onLanguage,
    },
    {
      key: 'notifications',
      icon: Bell,
      label: text.notifications,
      onPress: onNotifications,
    },
    {
      key: 'privacy',
      icon: Shield,
      label: text.privacy,
      onPress: onPrivacy,
    },
    {
      key: 'help',
      icon: CircleHelp,
      label: text.help,
      onPress: onHelp,
    },
    {
      key: 'logout',
      icon: LogOut,
      label: text.logOut,
      tone: 'heart',
      onPress: onLogOut,
    },
  ];

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: 22,
        overflow: 'hidden',
        ...shadow.card,
      }}
    >
      {rows.map((row, index) => {
        const Icon = row.icon;
        const tone = row.tone ?? 'ink';
        return (
          <PressableScale
            key={row.key}
            accessibilityLabel={row.label}
            onPress={row.onPress}
            style={{
              minHeight: 56,
              paddingHorizontal: spacing[4],
              paddingVertical: 12,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              borderTopWidth: index === 0 ? 0 : 1,
              borderTopColor: colors.line,
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 11,
                backgroundColor: tone === 'heart' ? colors.heartSoft : colors.surface2,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon
                color={tone === 'heart' ? colors.heart : colors.ink}
                size={17}
                strokeWidth={1.75}
              />
            </View>
            <Text style={{ flex: 1 }} tone={tone} variant="bodySm">
              {row.label}
            </Text>
            {row.value ? (
              <Text tone="muted" variant="label">
                {row.value}
              </Text>
            ) : null}
          </PressableScale>
        );
      })}
    </View>
  );
}
