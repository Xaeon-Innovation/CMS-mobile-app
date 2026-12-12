import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import ar from '@/i18n/locales/ar.json';
import en from '@/i18n/locales/en.json';
import type { Locale } from '@/stores/locale-store';

void i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources: {
    en: { translation: en },
    ar: { translation: ar },
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
});

export function setI18nLocale(locale: Locale) {
  if (i18n.language !== locale) {
    void i18n.changeLanguage(locale);
  }
}

export default i18n;
