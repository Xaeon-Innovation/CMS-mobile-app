/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        deep: '#2E4A36',
        primary: {
          DEFAULT: '#4A6F52',
          soft: '#E4ECE1',
          tint: '#CFDCCB',
        },
        cream: '#F7F5EF',
        surface: {
          DEFAULT: '#FFFFFF',
          2: '#F1F3EC',
        },
        ink: '#1E2922',
        muted: '#6A766D',
        faint: '#9AA59D',
        line: '#E3E7DE',
        gold: {
          DEFAULT: '#B8915A',
          soft: '#F4EBDD',
        },
        water: {
          DEFAULT: '#6E98A3',
          soft: '#E3EEF0',
        },
        sleep: {
          DEFAULT: '#8682A8',
          soft: '#ECEBF4',
        },
        heart: {
          DEFAULT: '#C0705F',
          soft: '#F6E7E2',
        },
      },
      fontFamily: {
        display: ['Zodiak-Regular'],
        sans: ['GeneralSans-Regular'],
        'sans-medium': ['GeneralSans-Medium'],
        'sans-semibold': ['GeneralSans-Semibold'],
        arabic: ['IBMPlexSansArabic_400Regular'],
        'arabic-medium': ['IBMPlexSansArabic_500Medium'],
        'arabic-semibold': ['IBMPlexSansArabic_600SemiBold'],
      },
      borderRadius: {
        input: '16px',
        card: '24px',
        hero: '28px',
        sheet: '30px',
        tab: '28px',
        pill: '999px',
      },
      spacing: {
        screen: '18px',
        section: '22px',
      },
    },
  },
  plugins: [],
};
