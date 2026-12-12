import type { ComponentProps } from 'react';
import { Tabs } from 'expo-router';
import { CalendarDays, House, Sparkles, Ticket, UserRound, type LucideIcon } from 'lucide-react-native';
import { useEffect } from 'react';
import { View } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text, type TextTone } from '@/components/ui/Text';
import { useTabBarHidden } from '@/components/navigation/use-tab-bar-hidden';
import { useStrings, type StringKey } from '@/i18n/strings';
import { motion } from '@/theme/motion';
import { colors, layout, radius, shadow } from '@/theme/tokens';

type Slot = {
  name: string;
  label: StringKey;
  icon: LucideIcon;
  center?: boolean;
};

const slots: Slot[] = [
  { name: 'index', label: 'home', icon: House },
  { name: 'visits', label: 'visits', icon: CalendarDays },
  { name: 'check', label: 'check', icon: Sparkles, center: true },
  { name: 'offers', label: 'offers', icon: Ticket },
  { name: 'profile', label: 'profile', icon: UserRound },
];

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

export function FloatingTabBar({ state, navigation }: TabBarProps) {
  const hidden = useTabBarHidden();
  const insets = useSafeAreaInsets();
  const copy = useStrings();

  if (hidden) return null;

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        start: layout.tabBarInset,
        end: layout.tabBarInset,
        bottom: insets.bottom + layout.tabBarBottom,
        height: layout.tabBarHeight + layout.tabBarRaise,
      }}
    >
      <View
        style={{
          position: 'absolute',
          start: 0,
          end: 0,
          bottom: 0,
          height: layout.tabBarHeight,
          borderRadius: radius.tab,
          overflow: 'hidden',
          backgroundColor: 'rgba(255,255,255,0.94)',
          ...shadow.tab,
        }}
      >
        <BlurView
          blurMethod="dimezisBlurView"
          intensity={40}
          style={{ position: 'absolute', top: 0, end: 0, bottom: 0, start: 0 }}
          tint="light"
        />
        <View className="flex-1 flex-row">
          {slots.map((slot) => {
            const index = state.routes.findIndex((route) => route.name === slot.name);
            const route = state.routes[index];
            if (!route) return null;
            const focused = state.index === index;
            return (
              <TabSlot
                key={slot.name}
                center={slot.center}
                focused={focused}
                icon={slot.icon}
                label={copy[slot.label]}
                onPress={() => {
                  const event = navigation.emit({
                    type: 'tabPress',
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (!focused && !event.defaultPrevented) {
                    navigation.navigate(route.name);
                  }
                }}
              />
            );
          })}
        </View>
      </View>
      <CenterButton
        accessibilityLabel={copy.check}
        focused={state.index === state.routes.findIndex((route) => route.name === 'check')}
        onPress={() => {
          const route = state.routes.find((item) => item.name === 'check');
          if (!route) return;
          const focused = state.routes[state.index]?.name === 'check';
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        }}
      />
    </View>
  );
}

function TabSlot({
  label,
  icon: Icon,
  focused,
  center,
  onPress,
}: {
  label: string;
  icon: LucideIcon;
  focused: boolean;
  center?: boolean;
  onPress: () => void;
}) {
  const fade = useFocusFade(focused);
  const tone: TextTone = focused ? 'deep' : 'faint';

  if (center) {
    return (
      <Animated.View
        importantForAccessibility="no-hide-descendants"
        style={[
          {
            flex: 1,
            height: layout.tabBarHeight,
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingBottom: 8,
          },
          fade,
        ]}
      >
        <Text importantForAccessibility="no" numberOfLines={1} tone={tone} variant="labelSm">
          {label}
        </Text>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[{ flex: 1 }, fade]}>
      <PressableScale
        accessibilityLabel={label}
        accessibilityState={{ selected: focused }}
        containerStyle={{ flex: 1 }}
        onPress={onPress}
        style={{
          flex: 1,
          height: layout.tabBarHeight,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
        }}
      >
        <Icon color={focused ? colors.deep : colors.faint} size={22} strokeWidth={focused ? 2.25 : 1.75} />
        <Text numberOfLines={1} tone={tone} variant="labelSm">
          {label}
        </Text>
      </PressableScale>
    </Animated.View>
  );
}

function CenterButton({
  focused,
  onPress,
  accessibilityLabel,
}: {
  focused: boolean;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  const outer = layout.centerButton + layout.centerRing * 2;

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', top: 0, start: 0, end: 0, alignItems: 'center', zIndex: 2 }}
    >
      <PressableScale
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected: focused }}
        onPress={onPress}
        style={{
          width: outer,
          height: outer,
          borderRadius: outer / 2,
          backgroundColor: colors.cream,
          padding: layout.centerRing,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: layout.centerButton,
            height: layout.centerButton,
            borderRadius: layout.centerButton / 2,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            ...shadow.glow,
          }}
        >
          <Sparkles color={colors.white} size={22} strokeWidth={focused ? 2.25 : 1.75} />
        </View>
      </PressableScale>
    </View>
  );
}

function useFocusFade(focused: boolean) {
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (!focused || reducedMotion) {
      opacity.value = 1;
      return;
    }
    opacity.value = 0.35;
    opacity.value = withTiming(1, { duration: motion.fadeDuration, easing: motion.easing });
  }, [focused, opacity, reducedMotion]);

  return useAnimatedStyle(() => ({ opacity: opacity.value }));
}
