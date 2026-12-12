import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTranslation } from 'react-i18next';

import { Text } from '@/components/ui/Text';
import { motion } from '@/theme/motion';
import { colors, radius, spacing } from '@/theme/tokens';

type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
};

export function BottomSheet({ visible, onClose, title, children }: BottomSheetProps) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(480);
  const scrim = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;
    if (reducedMotion) {
      translateY.value = 0;
      scrim.value = 1;
      return;
    }
    translateY.value = 480;
    scrim.value = 0;
    translateY.value = withSpring(0, motion.sheetSpring);
    scrim.value = withTiming(1, { duration: motion.fadeDuration, easing: motion.easing });
  }, [reducedMotion, scrim, translateY, visible]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));
  const scrimStyle = useAnimatedStyle(() => ({
    opacity: scrim.value,
  }));

  return (
    <Modal animationType="none" onRequestClose={onClose} statusBarTranslucent transparent visible={visible}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }, scrimStyle]}>
          <Pressable accessibilityLabel={t('common.close')} onPress={onClose} style={{ flex: 1 }} />
        </Animated.View>
        <Animated.View
          style={[
            {
              backgroundColor: colors.surface,
              borderTopStartRadius: radius.sheet,
              borderTopEndRadius: radius.sheet,
              paddingHorizontal: spacing.screen,
              paddingTop: 10,
              paddingBottom: Math.max(insets.bottom, 16) + 8,
            },
            sheetStyle,
          ]}
        >
          <View
            style={{
              alignSelf: 'center',
              width: 36,
              height: 4,
              borderRadius: radius.pill,
              backgroundColor: colors.line,
              marginBottom: 16,
            }}
          />
          {title ? <Text variant="title">{title}</Text> : null}
          <View style={{ marginTop: title ? 12 : 0 }}>{children}</View>
        </Animated.View>
      </View>
    </Modal>
  );
}
