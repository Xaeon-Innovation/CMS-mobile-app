import * as Haptics from 'expo-haptics';
import { Settings2 } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, Path, Rect } from 'react-native-svg';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useTrackersCopy } from '@/features/trackers/copy';
import { formatLitersValue } from '@/features/trackers/format';
import type { HydrationData } from '@/features/trackers/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, shadow } from '@/theme/tokens';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export function HydrationCard({
  data,
  onAdd,
  onOpenSettings,
}: {
  data: HydrationData;
  onAdd: (ml: number) => void;
  onOpenSettings: () => void;
}) {
  const text = useTrackersCopy();
  const locale = useLocaleStore((state) => state.locale);
  const lastAdd = useRef(0);
  const [hint, setHint] = useState(false);
  const progress = Math.max(0, Math.min(1, data.ml / Math.max(1, data.goalMl)));

  const add = (ml: number) => {
    lastAdd.current = ml;
    onAdd(ml);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    setHint(true);
  };

  const undo = () => {
    if (!lastAdd.current) return;
    onAdd(-lastAdd.current);
    lastAdd.current = 0;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  };

  return (
    <View style={cardStyle}>
      <View className="flex-row items-center justify-between">
        <Text variant="title">{text.hydration}</Text>
        <PressableScale
          accessibilityLabel={text.waterSettings}
          hitSlop={8}
          onPress={onOpenSettings}
          style={{
            minWidth: 44,
            minHeight: 44,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Settings2 color={colors.muted} size={18} strokeWidth={1.75} />
        </PressableScale>
      </View>

      <View className="flex-row items-center" style={{ gap: 18 }}>
        <WaterGlass progress={progress} />
        <View style={{ flex: 1, gap: 8 }}>
          <Text variant="numeral">{formatLitersValue(data.ml, locale)} L</Text>
          <Text tone="muted" variant="label">
            {text.goal} {formatLitersValue(data.goalMl, locale)} L · {text.nextReminder} {data.nextReminder}
          </Text>
          {hint ? (
            <Text tone="faint" variant="labelSm">
              {text.undoHint}
            </Text>
          ) : null}
        </View>
      </View>

      <View className="flex-row" style={{ gap: 8 }}>
        {[
          { ml: 150, label: text.add150 },
          { ml: 250, label: text.add250 },
          { ml: 500, label: text.add500 },
        ].map((item) => (
          <PressableScale
            key={item.ml}
            accessibilityLabel={item.label}
            containerStyle={{ flex: 1 }}
            onLongPress={undo}
            onPress={() => add(item.ml)}
            style={{
              minHeight: 44,
              borderRadius: radius.pill,
              backgroundColor: colors.waterSoft,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 8,
            }}
          >
            <Text style={{ color: colors.water }} variant="label">
              {item.label}
            </Text>
          </PressableScale>
        ))}
      </View>
    </View>
  );
}

function WaterGlass({ progress }: { progress: number }) {
  const width = 84;
  const height = 120;
  const fillHeight = height * progress;
  const wave = useSharedValue(0);

  useEffect(() => {
    wave.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [wave]);

  const animatedProps = useAnimatedProps(() => {
    const amp = 4;
    const shift = wave.value * 16;
    const y = height - fillHeight;
    const d = [
      `M 0 ${y + amp}`,
      `C ${12 + shift} ${y - amp}, ${28 + shift} ${y + amp}, ${42 + shift} ${y}`,
      `S ${70 + shift} ${y + amp}, ${width} ${y}`,
      `L ${width} ${height}`,
      `L 0 ${height}`,
      'Z',
    ].join(' ');
    return { d };
  });

  return (
    <View
      style={{
        width,
        height,
        borderRadius: 22,
        borderWidth: 2,
        borderColor: colors.water,
        overflow: 'hidden',
        backgroundColor: colors.waterSoft,
      }}
    >
      <Svg height={height} width={width}>
        <Defs>
          <ClipPath id="glass">
            <Rect height={height} rx={20} width={width} />
          </ClipPath>
        </Defs>
        <AnimatedPath animatedProps={animatedProps} clipPath="url(#glass)" fill={colors.water} />
      </Svg>
    </View>
  );
}

const cardStyle = {
  backgroundColor: colors.surface,
  borderRadius: radius.card,
  padding: 16,
  gap: 16,
  ...shadow.card,
} as const;
