import { useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Plus } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Polyline } from 'react-native-svg';

import { PressableScale } from '@/components/ui/PressableScale';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Text } from '@/components/ui/Text';
import { useHomeCopy } from '@/features/home/copy';
import { formatLiters, formatSleep, formatStepGoal, formatSteps, stepMeta } from '@/features/home/format';
import { readTodaySteps } from '@/features/home/health';
import { pushRoute } from '@/features/home/navigate';
import type { TrackerSetting } from '@/features/home/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius } from '@/theme/tokens';
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const GLASS_ML = 250;

export function HealthTrackers({ trackers, revision = 0 }: { trackers: TrackerSetting[]; revision?: number }) {
  const text = useHomeCopy();
  const visible = trackers.filter((tracker) => tracker.visible).sort((a, b) => a.order - b.order);
  const rows: TrackerSetting[][] = [];
  for (let index = 0; index < visible.length; index += 2) {
    rows.push(visible.slice(index, index + 2));
  }

  if (visible.length === 0) return null;

  return (
    <View style={{ gap: 12 }}>
      <SectionHeader actionLabel={text.manage} onSeeAll={() => pushRoute('/trackers')} title={text.health} />
      <View style={{ gap: 12 }}>
        {rows.map((row) => (
          <View className="flex-row" key={row.map((item) => item.id).join('-')} style={{ gap: 12 }}>
            {row.map((tracker) => (
              <View key={tracker.id} style={{ flex: 1 }}>
                <TrackerCard revision={revision} tracker={tracker} />
              </View>
            ))}
            {row.length === 1 ? <View style={{ flex: 1 }} /> : null}
          </View>
        ))}
      </View>
    </View>
  );
}

function TrackerCard({ tracker, revision }: { tracker: TrackerSetting; revision: number }) {
  if (tracker.id === 'water') return <WaterCard revision={revision} tracker={tracker} />;
  if (tracker.id === 'steps') return <StepsCard tracker={tracker} />;
  if (tracker.id === 'sleep') return <SleepCard tracker={tracker} />;
  if (tracker.id === 'heart') return <HeartCard tracker={tracker} />;
  return <SuggestedHomeCard tracker={tracker} />;
}

function WaterCard({ tracker, revision }: { tracker: TrackerSetting; revision: number }) {
  const text = useHomeCopy();
  const locale = useLocaleStore((state) => state.locale);
  const [added, setAdded] = useState(0);
  const current = tracker.current + added;

  useEffect(() => {
    setAdded(0);
  }, [revision]);
  const glasses = Math.round(current / GLASS_ML);
  const goalGlasses = Math.max(1, Math.round(tracker.goal / GLASS_ML));

  return (
    <View style={cardStyle}>
      <View className="flex-row items-start justify-between">
        <Text tone="muted" variant="labelSm">
          {text.water}
        </Text>
        <ProgressRing accent={colors.water} soft={colors.waterSoft} progress={current / tracker.goal} />
      </View>
      <Text variant="numeralSm">
        {formatLiters(current, locale)} / {formatLiters(tracker.goal, locale)} L
      </Text>
      <View className="flex-row items-end justify-between">
        <Text tone="muted" variant="labelSm">
          {text.glasses(glasses, goalGlasses)}
        </Text>
        <PressableScale
          accessibilityLabel={text.addWater}
          hitSlop={4}
          onPress={() => {
            setAdded((value) => value + GLASS_ML);
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
          }}
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: colors.water,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Plus color={colors.white} size={18} strokeWidth={2.25} />
        </PressableScale>
      </View>
    </View>
  );
}

function StepsCard({ tracker }: { tracker: TrackerSetting }) {
  const text = useHomeCopy();
  const locale = useLocaleStore((state) => state.locale);
  const [liveSteps, setLiveSteps] = useState<number | null>(null);
  const steps = liveSteps ?? tracker.current;

  useFocusEffect(
    useCallback(() => {
      let active = true;
      readTodaySteps().then((value) => {
        if (active && value != null) setLiveSteps(value);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <View style={cardStyle}>
      <Text tone="muted" variant="labelSm">
        {text.steps}
      </Text>
      <Text variant="numeralSm">
        {formatSteps(steps, locale)} / {formatStepGoal(tracker.goal, locale)}
      </Text>
      <Bar accent={colors.primary} progress={steps / tracker.goal} track={colors.primaryTint} />
      <Text tone="muted" variant="labelSm">
        {liveSteps == null && tracker.extra ? tracker.extra : stepMeta(steps, locale)}
      </Text>
    </View>
  );
}

function SleepCard({ tracker }: { tracker: TrackerSetting }) {
  const text = useHomeCopy();
  const locale = useLocaleStore((state) => state.locale);

  return (
    <View style={cardStyle}>
      <Text tone="muted" variant="labelSm">
        {text.sleep}
      </Text>
      <Text variant="numeralSm">{formatSleep(tracker.current, locale)}</Text>
      <Bar accent={colors.sleep} progress={tracker.current / tracker.goal} track={colors.sleepSoft} />
    </View>
  );
}

function HeartCard({ tracker }: { tracker: TrackerSetting }) {
  const text = useHomeCopy();
  const locale = useLocaleStore((state) => state.locale);

  return (
    <View style={cardStyle}>
      <Text tone="muted" variant="labelSm">
        {text.heart}
      </Text>
      <Text variant="numeralSm">
        {formatSteps(tracker.current, locale)} {text.bpm}
      </Text>
      <Svg height={28} width="100%" viewBox="0 0 120 28">
        <Polyline
          fill="none"
          points="0,16 16,16 24,16 30,8 36,22 42,6 48,20 54,14 70,14 78,14 84,10 90,18 96,14 120,14"
          stroke={colors.heart}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
      </Svg>
    </View>
  );
}

function SuggestedHomeCard({ tracker }: { tracker: TrackerSetting }) {
  const text = useHomeCopy();
  const locale = useLocaleStore((state) => state.locale);
  const label =
    tracker.id === 'medication' ? text.medication : tracker.id === 'bloodSugar' ? text.bloodSugar : text.mood;
  const value =
    tracker.id === 'mood'
      ? `${formatSteps(tracker.current, locale)} / ${formatSteps(tracker.goal, locale)}`
      : tracker.id === 'bloodSugar'
        ? `${formatSteps(tracker.current, locale)}`
        : tracker.extra ?? label;

  return (
    <View style={cardStyle}>
      <Text tone="muted" variant="labelSm">
        {label}
      </Text>
      <Text numberOfLines={2} variant="numeralSm">
        {value}
      </Text>
      {tracker.extra && tracker.id !== 'medication' ? (
        <Text tone="muted" variant="labelSm">
          {tracker.extra}
        </Text>
      ) : null}
    </View>
  );
}

function ProgressRing({ progress, accent, soft }: { progress: number; accent: string; soft: string }) {
  const size = 44;
  const stroke = 3.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const value = useSharedValue(0);

  useEffect(() => {
    value.value = withTiming(Math.max(0, Math.min(1, progress)), { duration: 450 });
  }, [progress, value]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - value.value),
  }));

  return (
    <Svg height={size} width={size} style={{ transform: [{ rotate: '-90deg' }] }}>
      <Circle cx={size / 2} cy={size / 2} fill="none" r={radius} stroke={soft} strokeWidth={stroke} />
      <AnimatedCircle
        animatedProps={animatedProps}
        cx={size / 2}
        cy={size / 2}
        fill="none"
        r={radius}
        stroke={accent}
        strokeDasharray={`${circumference} ${circumference}`}
        strokeLinecap="round"
        strokeWidth={stroke}
      />
    </Svg>
  );
}

function Bar({ progress, accent, track }: { progress: number; accent: string; track: string }) {
  const width = `${Math.max(0, Math.min(1, progress)) * 100}%` as const;
  return (
    <View style={{ height: 4, borderRadius: radius.pill, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width, height: 4, borderRadius: radius.pill, backgroundColor: accent, alignSelf: 'flex-start' }} />
    </View>
  );
}

const cardStyle = {
  backgroundColor: colors.surface,
  borderRadius: radius.card,
  padding: 14,
  gap: 10,
  minHeight: 148,
} as const;
