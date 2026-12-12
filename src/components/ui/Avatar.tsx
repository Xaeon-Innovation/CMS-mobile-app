import { Image } from 'expo-image';
import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { Text, type TextVariant } from '@/components/ui/Text';
import { colors } from '@/theme/tokens';

const presets = {
  22: 22,
  40: 40,
  50: 50,
  56: 56,
  72: 72,
} as const;

const variants: Record<keyof typeof presets, TextVariant> = {
  22: 'labelSm',
  40: 'label',
  50: 'label',
  56: 'title',
  72: 'title',
};

type AvatarProps = {
  name: string;
  size?: keyof typeof presets | number;
  photoUrl?: string | null;
};

function initialsFor(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function resolveSize(size: AvatarProps['size']) {
  if (typeof size === 'number' && !(size in presets)) return size;
  return presets[(size as keyof typeof presets) ?? 40] ?? 40;
}

function resolveVariant(size: AvatarProps['size']): TextVariant {
  if (typeof size === 'number' && size in variants) {
    return variants[size as keyof typeof variants];
  }
  if (typeof size === 'number') {
    if (size <= 28) return 'labelSm';
    if (size <= 48) return 'label';
    return 'title';
  }
  return variants[size ?? 40];
}

export function Avatar({ name, size = 40, photoUrl }: AvatarProps) {
  const dimension = resolveSize(size);
  const gradientId = useId().replace(/:/g, '');

  if (photoUrl) {
    return (
      <Image
        accessibilityLabel={name}
        source={{ uri: photoUrl }}
        style={{ width: dimension, height: dimension, borderRadius: dimension / 2 }}
      />
    );
  }

  return (
    <View style={{ width: dimension, height: dimension }}>
      <Svg height={dimension} width={dimension}>
        <Defs>
          <LinearGradient id={gradientId} x1="0" x2="1" y1="0" y2="1">
            <Stop offset="0" stopColor={colors.primarySoft} />
            <Stop offset="1" stopColor={colors.primaryTint} />
          </LinearGradient>
        </Defs>
        <Circle cx={dimension / 2} cy={dimension / 2} fill={`url(#${gradientId})`} r={dimension / 2} />
      </Svg>
      <View
        className="items-center justify-center"
        style={{ position: 'absolute', top: 0, end: 0, bottom: 0, start: 0 }}
      >
        <Text tone="primary" variant={resolveVariant(size)}>
          {initialsFor(name)}
        </Text>
      </View>
    </View>
  );
}
