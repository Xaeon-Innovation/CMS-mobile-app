import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SunMedium, X } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useProfileCopy } from '@/features/profile/copy';
import { formatPoints, tierForPoints } from '@/features/profile/format';
import { useProfileQuery, useQrTokenQuery } from '@/features/profile/queries';
import { ScanFrame } from '@/features/profile/ScanLine';
import type { ProfileMember } from '@/features/profile/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, layout, radius, shadow, spacing } from '@/theme/tokens';

async function raiseBrightness() {
  if (Platform.OS === 'web') return null;
  try {
    const Brightness = await import('expo-brightness');
    const available = await Brightness.isAvailableAsync();
    if (!available) return null;
    const previous = await Brightness.getBrightnessAsync();
    await Brightness.setBrightnessAsync(1);
    return previous;
  } catch {
    return null;
  }
}

async function restoreBrightness(previous: number | null) {
  if (previous == null || Platform.OS === 'web') return;
  try {
    const Brightness = await import('expo-brightness');
    await Brightness.setBrightnessAsync(previous);
  } catch {
    // Ignore restore failures on simulators / unsupported platforms.
  }
}

export function CardScanScreen() {
  const text = useProfileCopy();
  const locale = useLocaleStore((state) => state.locale);
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ memberId?: string }>();
  const profile = useProfileQuery();
  const previousBrightness = useRef<number | null>(null);

  const members = useMemo(() => {
    if (!profile.data) return [] as ProfileMember[];
    return [profile.data.member, ...profile.data.family];
  }, [profile.data]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const activeId =
    selectedId ??
    (typeof params.memberId === 'string' ? params.memberId : null) ??
    profile.data?.member.id ??
    null;
  const member = members.find((item) => item.id === activeId) ?? profile.data?.member ?? null;
  const thresholds = profile.data?.tierThresholds;
  const qr = useQrTokenQuery(activeId, Boolean(activeId));

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const previous = await raiseBrightness();
      if (!cancelled) previousBrightness.current = previous;
    })();
    return () => {
      cancelled = true;
      void restoreBrightness(previousBrightness.current);
    };
  }, []);

  const close = () => {
    void restoreBrightness(previousBrightness.current).then(() => {
      previousBrightness.current = null;
      if (router.canGoBack()) router.back();
      else router.replace('/profile');
    });
  };

  const boostBrightness = () => {
    void raiseBrightness().then((previous) => {
      if (previous != null) previousBrightness.current = previousBrightness.current ?? previous;
    });
  };

  const tier = member && thresholds ? tierForPoints(member.lifetimePoints, thresholds) : 'bronze';

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#2A4232', '#1A2E22', '#142018']}
        end={{ x: 0.5, y: 1 }}
        start={{ x: 0.2, y: 0 }}
        style={{ flex: 1 }}
      >
        <View
          style={{
            paddingTop: insets.top + spacing[3],
            paddingHorizontal: spacing.screen,
            flex: 1,
          }}
        >
          <View className="flex-row items-center justify-between" style={{ minHeight: layout.iconButton }}>
            <IconChrome accessibilityLabel={text.close} icon={X} onPress={close} />
            <IconChrome accessibilityLabel={text.brightness} icon={SunMedium} onPress={boostBrightness} />
          </View>

          <ScrollView
            contentContainerStyle={{
              paddingTop: 18,
              paddingBottom: Math.max(insets.bottom, 24) + 16,
              gap: 18,
              alignItems: 'center',
            }}
            showsVerticalScrollIndicator={false}
          >
            <ScrollView
              horizontal
              contentContainerStyle={{ gap: 8, paddingHorizontal: 4 }}
              showsHorizontalScrollIndicator={false}
              style={{ alignSelf: 'stretch' }}
            >
              {members.map((item) => {
                const selected = item.id === activeId;
                return (
                  <PressableScale
                    key={item.id}
                    accessibilityLabel={item.isYou ? text.me : item.firstName}
                    onPress={() => setSelectedId(item.id)}
                    style={{
                      minHeight: 36,
                      paddingHorizontal: 14,
                      borderRadius: radius.pill,
                      backgroundColor: selected ? colors.white : 'rgba(255,255,255,0.14)',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: 1,
                      borderColor: selected ? colors.white : 'rgba(255,255,255,0.22)',
                    }}
                  >
                    <Text tone={selected ? 'deep' : 'white'} variant="label">
                      {item.isYou ? text.me : item.firstName}
                    </Text>
                  </PressableScale>
                );
              })}
            </ScrollView>

            <View
              style={{
                alignSelf: 'stretch',
                backgroundColor: colors.white,
                borderRadius: 30,
                padding: spacing[6],
                gap: 16,
                alignItems: 'center',
                ...shadow.card,
              }}
            >
              {!member || !thresholds ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <>
                  <Text tone="muted" variant="label" style={{ letterSpacing: 0.4 }}>
                    {`${text.tiers[tier]} · ${member.membershipNo}`}
                  </Text>
                  <Text variant="display" style={{ fontSize: 26, lineHeight: 32, textAlign: 'center' }}>
                    {member.name}
                  </Text>

                  <ScanFrame>
                    {qr.isPending && !qr.data ? (
                      <ActivityIndicator color={colors.primary} />
                    ) : (
                      <QRCode
                        backgroundColor={colors.white}
                        color={colors.ink}
                        ecl="M"
                        size={196}
                        value={qr.data?.token ?? member.membershipNo}
                      />
                    )}
                  </ScanFrame>

                  <Text tone="faint" variant="labelSm">
                    {text.codeRefreshes}
                  </Text>

                  <View
                    className="flex-row"
                    style={{
                      alignSelf: 'stretch',
                      justifyContent: 'space-between',
                      paddingTop: 4,
                      gap: 8,
                    }}
                  >
                    <Stat label={text.points} value={formatPoints(member.lifetimePoints, locale)} />
                    <Stat label={text.blood} value={member.bloodType} />
                    <Stat
                      label={text.insurance}
                      value={member.insuranceProvider}
                    />
                  </View>
                </>
              )}
            </View>

            <Text
              tone="white"
              variant="bodySm"
              style={{ textAlign: 'center', opacity: 0.78, maxWidth: 320, lineHeight: 20 }}
            >
              {text.scanCaption}
            </Text>
          </ScrollView>
        </View>
      </LinearGradient>
    </View>
  );
}

function IconChrome({
  icon: Icon,
  accessibilityLabel,
  onPress,
}: {
  icon: typeof X;
  accessibilityLabel: string;
  onPress: () => void;
}) {
  return (
    <PressableScale
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={{
        width: layout.iconButton,
        height: layout.iconButton,
        borderRadius: layout.iconButton / 2,
        backgroundColor: 'rgba(255,255,255,0.16)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.28)',
      }}
    >
      <Icon color={colors.white} size={18} strokeWidth={1.75} />
    </PressableScale>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Text tone="faint" variant="labelSm">
        {label}
      </Text>
      <Text numberOfLines={1} variant="label">
        {value}
      </Text>
    </View>
  );
}
