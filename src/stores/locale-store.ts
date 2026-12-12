import AsyncStorage from '@react-native-async-storage/async-storage';
import { reloadAppAsync } from 'expo';
import { I18nManager, Platform } from 'react-native';
import { create } from 'zustand';

import { setI18nLocale } from '@/i18n';

export type Locale = 'en' | 'ar';

const STORAGE_KEY = 'mobadra.locale';

type LocaleState = {
  locale: Locale;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setLocale: (locale: Locale) => Promise<void>;
};

function isLocale(value: string | null): value is Locale {
  return value === 'en' || value === 'ar';
}

function readWebLocale(): Locale {
  if (Platform.OS !== 'web' || typeof localStorage === 'undefined') return 'en';
  const value = localStorage.getItem(STORAGE_KEY);
  return isLocale(value) ? value : 'en';
}

function applyWebDirection(locale: Locale) {
  const rtl = locale === 'ar';
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(rtl);
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('dir', rtl ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', locale);
  }
}

if (Platform.OS === 'web') {
  applyWebDirection(readWebLocale());
}

async function reloadApp() {
  if (Platform.OS === 'web') {
    globalThis.location?.reload();
    return;
  }
  await reloadAppAsync();
}

async function syncNativeDirection(locale: Locale) {
  const rtl = locale === 'ar';
  I18nManager.allowRTL(true);
  if (I18nManager.isRTL === rtl) return false;
  I18nManager.forceRTL(rtl);
  await reloadApp();
  return true;
}

export const useLocaleStore = create<LocaleState>((set, get) => ({
  locale: Platform.OS === 'web' ? readWebLocale() : 'en',
  hydrated: Platform.OS === 'web',
  hydrate: async () => {
    if (Platform.OS === 'web') {
      const locale = readWebLocale();
      applyWebDirection(locale);
      setI18nLocale(locale);
      set({ locale, hydrated: true });
      return;
    }

    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    const locale: Locale = isLocale(stored) ? stored : 'en';
    setI18nLocale(locale);
    set({ locale });
    const reloading = await syncNativeDirection(locale);
    if (!reloading) set({ hydrated: true });
  },
  setLocale: async (locale) => {
    if (get().locale === locale && (Platform.OS === 'web' || I18nManager.isRTL === (locale === 'ar'))) {
      return;
    }

    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, locale);
    }
    await AsyncStorage.setItem(STORAGE_KEY, locale);
    setI18nLocale(locale);
    set({ locale });

    if (Platform.OS === 'web') {
      await reloadApp();
      return;
    }

    await syncNativeDirection(locale);
  },
}));
