import type { LucideIcon } from 'lucide-react-native';
import { Lock } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { Toggle } from '@/components/ui/Toggle';
import { useNotificationsCopy } from '@/features/notifications/copy';
import { colors, shadow, spacing } from '@/theme/tokens';

export function SettingsGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <View style={{ gap: 10 }}>
      <Text tone="muted" variant="label">
        {title}
      </Text>
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: 22,
          overflow: 'hidden',
          ...shadow.card,
        }}
      >
        {children}
      </View>
    </View>
  );
}

export function SettingsRow({
  icon: Icon,
  title,
  body,
  value,
  onValueChange,
  locked,
  end,
  expanded,
  first = false,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  value?: boolean;
  onValueChange?: (next: boolean) => void;
  locked?: boolean;
  end?: ReactNode;
  expanded?: ReactNode;
  first?: boolean;
}) {
  const text = useNotificationsCopy();

  return (
    <View
      style={{
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.line,
        paddingHorizontal: spacing[4],
        paddingVertical: 12,
        gap: 10,
      }}
    >
      <View className="flex-row items-center" style={{ gap: 12 }}>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 11,
            backgroundColor: colors.surface2,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon color={colors.ink} size={17} strokeWidth={1.75} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodySm">{title}</Text>
          <Text numberOfLines={1} tone="muted" variant="labelSm">
            {body}
          </Text>
        </View>
        {locked ? (
          <View className="flex-row items-center" style={{ gap: 4 }}>
            <Lock color={colors.faint} size={14} strokeWidth={1.75} />
            <Text tone="faint" variant="labelSm">
              {text.alwaysOn}
            </Text>
          </View>
        ) : end ? (
          end
        ) : typeof value === 'boolean' && onValueChange ? (
          <Toggle accessibilityLabel={title} onValueChange={onValueChange} value={value} />
        ) : null}
      </View>
      {expanded}
    </View>
  );
}

export function ChipMulti({
  options,
  values,
  onChange,
}: {
  options: Array<{ value: string; label: string }>;
  values: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <View className="flex-row flex-wrap" style={{ gap: 8 }}>
      {options.map((option) => {
        const selected = values.includes(option.value);
        return (
          <PressableScale
            key={option.value}
            onPress={() => {
              if (selected) onChange(values.filter((v) => v !== option.value));
              else onChange([...values, option.value]);
            }}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 999,
              backgroundColor: selected ? colors.deep : colors.surface2,
            }}
          >
            <Text tone={selected ? 'white' : 'ink'} variant="labelSm">
              {option.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

export function Segmented({
  options,
  value,
  onChange,
}: {
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <View
      className="flex-row"
      style={{
        backgroundColor: colors.surface2,
        borderRadius: 14,
        padding: 4,
        gap: 4,
      }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <PressableScale
            key={option.value}
            onPress={() => onChange(option.value)}
            style={{
              flex: 1,
              minHeight: 36,
              borderRadius: 11,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 6,
              backgroundColor: selected ? colors.surface : 'transparent',
            }}
          >
            <Text
              numberOfLines={1}
              tone={selected ? 'ink' : 'muted'}
              variant="labelSm"
              style={{ textAlign: 'center' }}
            >
              {option.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

export function TimeStepper({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (next: string) => void;
  label: string;
}) {
  const [h, m] = value.split(':').map(Number);
  function bump(deltaMinutes: number) {
    const total = (((h * 60 + m + deltaMinutes) % (24 * 60)) + 24 * 60) % (24 * 60);
    const nh = Math.floor(total / 60);
    const nm = total % 60;
    onChange(`${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`);
  }
  return (
    <View style={{ gap: 4, minWidth: 96 }}>
      <Text tone="faint" variant="labelSm">
        {label}
      </Text>
      <View className="flex-row items-center" style={{ gap: 6 }}>
        <PressableScale
          onPress={() => bump(-30)}
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            backgroundColor: colors.surface2,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text variant="label">−</Text>
        </PressableScale>
        <Text variant="label">{value}</Text>
        <PressableScale
          onPress={() => bump(30)}
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            backgroundColor: colors.surface2,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text variant="label">+</Text>
        </PressableScale>
      </View>
    </View>
  );
}
