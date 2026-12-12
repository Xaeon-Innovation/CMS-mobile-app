import 'react-native-gesture-handler';
import '@/i18n';

import { Stack, useRouter, useSegments, type Href } from 'expo-router';
import * as Linking from 'expo-linking';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ToastHost } from '@/components/ui/ToastHost';
import { NotificationProvider } from '@/features/notifications/NotificationProvider';
import { openDeepLink } from '@/lib/deep-links';
import { isApiConfigured } from '@/lib/api-config';
import { queryClient } from '@/lib/query-client';
import { useAuthStore } from '@/stores/auth-store';
import { useLocaleStore } from '@/stores/locale-store';
import { fontAssets } from '@/theme/fonts';
import { colors } from '@/theme/tokens';

import '../global.css';

SplashScreen.preventAutoHideAsync();

function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const segments = useSegments();
  const hydrated = useAuthStore((s) => s.hydrated);
  const subject = useAuthStore((s) => s.subject);
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (!hydrated) return;

    // Fixture / offline demo: no API configured → allow browsing without login.
    if (!isApiConfigured()) return;

    const root = String(segments[0] ?? '');
    const inAuth = root === 'auth';
    const inStaff = root === 'staff';
    const authed = Boolean(accessToken && subject);

    if (!authed && !inAuth) {
      router.replace('/auth/login' as Href);
      return;
    }

    if (authed && inAuth) {
      router.replace((subject === 'employee' ? '/staff' : '/') as Href);
      return;
    }

    if (authed && subject === 'employee' && !inStaff && root !== 'auth') {
      // Keep staff out of patient tabs
      if (root === '(tabs)' || !root) {
        router.replace('/staff' as Href);
      }
    }

    if (authed && subject === 'patient' && inStaff) {
      router.replace('/' as Href);
    }
  }, [hydrated, accessToken, subject, segments, router]);

  return <>{children}</>;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts(fontAssets);
  const localeHydrated = useLocaleStore((state) => state.hydrated);
  const hydrateLocale = useLocaleStore((state) => state.hydrate);
  const authHydrated = useAuthStore((state) => state.hydrated);
  const hydrateAuth = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    hydrateLocale();
    void hydrateAuth();
  }, [hydrateLocale, hydrateAuth]);

  useEffect(() => {
    if (fontsLoaded && localeHydrated && authHydrated) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, localeHydrated, authHydrated]);

  useEffect(() => {
    if (!fontsLoaded || !localeHydrated || !authHydrated) return;

    const handleUrl = (url: string | null) => {
      if (!url) return;
      openDeepLink(url);
    };

    void Linking.getInitialURL().then(handleUrl);
    const sub = Linking.addEventListener('url', ({ url }) => handleUrl(url));
    return () => sub.remove();
  }, [fontsLoaded, localeHydrated, authHydrated]);

  if (!fontsLoaded || !localeHydrated || !authHydrated) {
    return <View style={{ flex: 1, backgroundColor: colors.cream }} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.cream }}>
      <QueryClientProvider client={queryClient}>
        <NotificationProvider>
          <StatusBar style="dark" />
          <AuthGate>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.cream },
              }}
            >
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="auth" />
              <Stack.Screen name="staff" />
              <Stack.Screen
                name="book"
                options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
              />
              <Stack.Screen
                name="card/index"
                options={{ presentation: 'fullScreenModal', animation: 'fade' }}
              />
              <Stack.Screen
                name="family/edit"
                options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
              />
              <Stack.Screen name="claim" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
              <Stack.Screen name="offer/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
              <Stack.Screen name="notifications/index" />
              <Stack.Screen name="notifications/settings" />
            </Stack>
          </AuthGate>
          <ToastHost />
        </NotificationProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
