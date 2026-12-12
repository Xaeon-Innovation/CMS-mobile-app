import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
} from '@expo-google-fonts/ibm-plex-sans-arabic';

export const fontFamily = {
  display: 'Zodiak-Regular',
  sans: 'GeneralSans-Regular',
  sansMedium: 'GeneralSans-Medium',
  sansSemibold: 'GeneralSans-Semibold',
  arabic: 'IBMPlexSansArabic_400Regular',
  arabicMedium: 'IBMPlexSansArabic_500Medium',
  arabicSemibold: 'IBMPlexSansArabic_600SemiBold',
} as const;

export const fontAssets = {
  'Zodiak-Regular': require('../../assets/fonts/Zodiak-Regular.ttf'),
  'GeneralSans-Regular': require('../../assets/fonts/GeneralSans-Regular.ttf'),
  'GeneralSans-Medium': require('../../assets/fonts/GeneralSans-Medium.ttf'),
  'GeneralSans-Semibold': require('../../assets/fonts/GeneralSans-Semibold.ttf'),
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
};
