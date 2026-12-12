import { Image } from 'expo-image';
import { ArrowUp, Mic, Paperclip, X } from 'lucide-react-native';
import { TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useCheckCopy } from '@/features/check/copy';
import { colors, layout, radius, shadow, spacing } from '@/theme/tokens';

type ComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onAttach: () => void;
  onClearAttachment?: () => void;
  attachmentUri?: string | null;
  onMic: () => void;
  listening?: boolean;
  disabled?: boolean;
};

export function Composer({
  value,
  onChange,
  onSend,
  onAttach,
  onClearAttachment,
  attachmentUri,
  onMic,
  listening = false,
  disabled = false,
}: ComposerProps) {
  const text = useCheckCopy();
  const insets = useSafeAreaInsets();
  const hasText = value.trim().length > 0 || Boolean(attachmentUri);
  const bottomPad = layout.tabClearance - 24 + Math.max(insets.bottom - 8, 0);

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
      <LinearGradient colors={['rgba(247,245,239,0)', colors.cream]} style={{ height: 20 }} />
      <View
        style={{
          backgroundColor: colors.cream,
          paddingHorizontal: spacing.screen,
          paddingBottom: bottomPad,
          paddingTop: 4,
          gap: 8,
        }}
      >
        {attachmentUri ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Image
              contentFit="cover"
              source={{ uri: attachmentUri }}
              style={{ width: 48, height: 48, borderRadius: 12 }}
            />
            <Text style={{ flex: 1 }} tone="muted" variant="labelSm">
              {text.photoAttached}
            </Text>
            <PressableScale
              accessibilityLabel={text.close}
              hitSlop={6}
              onPress={onClearAttachment}
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: colors.surface2,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X color={colors.muted} size={14} strokeWidth={2} />
            </PressableScale>
          </View>
        ) : null}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            backgroundColor: colors.surface,
            borderRadius: radius.pill,
            paddingStart: 6,
            paddingEnd: 6,
            paddingVertical: 6,
            minHeight: 56,
            ...shadow.card,
          }}
        >
          <PressableScale
            accessibilityLabel={text.attach}
            disabled={disabled}
            hitSlop={4}
            onPress={onAttach}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Paperclip color={colors.muted} size={18} strokeWidth={1.75} />
          </PressableScale>

          <TextInput
            editable={!disabled}
            multiline
            onChangeText={onChange}
            placeholder={listening ? text.listening : text.placeholder}
            placeholderTextColor={colors.faint}
            style={{
              flex: 1,
              maxHeight: 96,
              paddingVertical: 8,
              fontSize: 15,
              color: colors.ink,
              textAlignVertical: 'center',
            }}
            value={value}
          />

          <PressableScale
            accessibilityLabel={hasText ? text.send : listening ? text.stopListening : text.mic}
            disabled={disabled && !listening}
            onPress={hasText ? onSend : onMic}
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
              ...shadow.glow,
            }}
          >
            {hasText ? (
              <ArrowUp color={colors.white} size={20} strokeWidth={2.25} />
            ) : (
              <Mic color={colors.white} size={20} strokeWidth={2} />
            )}
          </PressableScale>
        </View>
        {listening ? (
          <Text style={{ marginTop: 6, textAlign: 'center' }} tone="primary" variant="labelSm">
            {text.listening}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
