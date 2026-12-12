import { useEffect } from 'react';
import { View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, radius } from '@/theme/tokens';

type BoneProps = {
  width: DimensionValue;
  height: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

export function SkeletonBone({ width, height, radius: boneRadius = 12, style }: BoneProps) {
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(reducedMotion ? 0.7 : 0.45);

  useEffect(() => {
    if (reducedMotion) {
      opacity.value = 0.7;
      return;
    }
    opacity.value = withRepeat(
      withTiming(0.95, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [opacity, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: boneRadius,
          backgroundColor: colors.primaryTint,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

export function SkeletonText() {
  return (
    <View style={{ gap: 8 }}>
      <SkeletonBone height={14} width="72%" />
      <SkeletonBone height={14} width="100%" />
      <SkeletonBone height={14} width="46%" />
    </View>
  );
}

export function SkeletonRow() {
  return (
    <View className="flex-row items-center" style={{ gap: 12 }}>
      <SkeletonBone height={40} radius={20} width={40} />
      <View style={{ flex: 1, gap: 8 }}>
        <SkeletonBone height={14} width="58%" />
        <SkeletonBone height={12} width="36%" />
      </View>
    </View>
  );
}

export function SkeletonCard() {
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.card,
        padding: 16,
        gap: 12,
      }}
    >
      <SkeletonBone height={16} width="40%" />
      <SkeletonBone height={12} width="88%" />
      <SkeletonBone height={12} width="64%" />
    </View>
  );
}

export function SkeletonHero() {
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.hero,
        padding: 16,
        gap: 14,
      }}
    >
      <SkeletonBone height={120} radius={18} width="100%" />
      <SkeletonBone height={18} width="52%" />
      <SkeletonBone height={12} width="74%" />
    </View>
  );
}
