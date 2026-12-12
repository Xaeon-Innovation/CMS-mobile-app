import { Check, type LucideIcon } from 'lucide-react-native';
import { View, TextInput, type KeyboardTypeOptions } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useLocaleStore } from '@/stores/locale-store';
import { fontFamily } from '@/theme/fonts';
import { colors, layout, radius, typography } from '@/theme/tokens';

export type InputState = 'default' | 'autofilled' | 'dashed' | 'error';

type InputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  icon?: LucideIcon;
  state?: InputState;
  message?: string;
  optional?: boolean;
  optionalLabel?: string;
  multiline?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: KeyboardTypeOptions;
  secureTextEntry?: boolean;
  successMessage?: string;
};

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  icon: Icon,
  state = 'default',
  message,
  optional = false,
  optionalLabel = 'OPTIONAL',
  multiline = false,
  autoCapitalize,
  keyboardType,
  secureTextEntry = false,
  successMessage,
}: InputProps) {
  const locale = useLocaleStore((store) => store.locale);
  const family = locale === 'ar' ? fontFamily.arabic : fontFamily.sans;

  return (
    <View style={{ gap: 6 }}>
      <View className="flex-row items-center" style={{ gap: 8 }}>
        <Text tone="muted" variant="label">
          {label}
        </Text>
        {optional ? (
          <Text tone="faint" variant="labelSm">
            {optionalLabel}
          </Text>
        ) : null}
      </View>
      <View
        style={{
          minHeight: multiline ? 96 : layout.inputHeight,
          height: multiline ? undefined : layout.inputHeight,
          borderRadius: radius.input,
          paddingHorizontal: 16,
          paddingVertical: multiline ? 12 : 0,
          flexDirection: 'row',
          alignItems: multiline ? 'flex-start' : 'center',
          gap: 10,
          backgroundColor: state === 'autofilled' ? colors.primarySoft : colors.surface,
          borderWidth: state === 'dashed' ? 1.5 : 1,
          borderStyle: state === 'dashed' ? 'dashed' : 'solid',
          borderColor:
            state === 'error' ? colors.heart : state === 'autofilled' ? 'transparent' : colors.line,
        }}
      >
        {Icon ? (
          <Icon
            color={state === 'error' ? colors.heart : colors.muted}
            size={18}
            strokeWidth={1.75}
            style={multiline ? { marginTop: 2 } : undefined}
          />
        ) : null}
        <TextInput
          accessibilityLabel={label}
          autoCapitalize={autoCapitalize}
          keyboardType={keyboardType}
          multiline={multiline}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          placeholder={placeholder}
          placeholderTextColor={colors.faint}
          style={{
            flex: 1,
            fontFamily: family,
            fontSize: typography.body,
            color: colors.ink,
            paddingVertical: 0,
            textAlignVertical: multiline ? 'top' : 'center',
            minHeight: multiline ? 72 : undefined,
          }}
          value={value}
        />
        {state === 'autofilled' ? <Check color={colors.primary} size={18} strokeWidth={2} /> : null}
      </View>
      {state === 'error' && message ? (
        <Text tone="heart" variant="labelSm">
          {message}
        </Text>
      ) : null}
      {successMessage ? (
        <Text style={{ color: colors.primary }} variant="labelSm">
          {successMessage}
        </Text>
      ) : null}
    </View>
  );
}
