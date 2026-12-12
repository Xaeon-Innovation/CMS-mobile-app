import { useLocaleStore } from '@/stores/locale-store';

const copy = {
  en: {
    title: 'Partner offers',
    back: 'Back',
    filter: 'Filter offers',
    searchPlaceholder: 'Search offers, hospitals…',
    search: 'Search',
    all: 'All',
    package: 'Package',
    free: 'Free',
    emptyTitle: 'No offers match',
    emptyBody: 'Try another specialty, clear filters, or search for a hospital.',
    emptyAction: 'Clear filters',
    validUntil: 'Valid until',
    duration: 'Duration',
    youEarn: 'You earn',
    pointsEarn: (value: string) => `+${value} pts`,
    book: 'Book with this offer',
    applyFilters: 'Apply filters',
    reset: 'Reset',
    hospitals: 'Hospital',
    specialties: 'Specialty',
    priceRange: 'Price range',
    endingSoon: 'Ending soon',
    anyPrice: 'Any price',
    under200: 'Under AED 200',
    from200: 'AED 200–400',
    over400: 'Over AED 400',
    loadingMore: 'Loading more…',
  },
  ar: {
    title: 'عروض الشركاء',
    back: 'رجوع',
    filter: 'تصفية العروض',
    searchPlaceholder: 'ابحث عن عروض أو مستشفيات…',
    search: 'بحث',
    all: 'الكل',
    package: 'باقة',
    free: 'مجاناً',
    emptyTitle: 'لا عروض مطابقة',
    emptyBody: 'جرّب تخصصاً آخر أو امسح الفلاتر أو ابحث باسم المستشفى.',
    emptyAction: 'مسح الفلاتر',
    validUntil: 'صالح حتى',
    duration: 'المدة',
    youEarn: 'تربح',
    pointsEarn: (value: string) => `+${value} نقطة`,
    book: 'احجز بهذا العرض',
    applyFilters: 'تطبيق الفلاتر',
    reset: 'إعادة ضبط',
    hospitals: 'المستشفى',
    specialties: 'التخصص',
    priceRange: 'نطاق السعر',
    endingSoon: 'ينتهي قريباً',
    anyPrice: 'أي سعر',
    under200: 'أقل من ٢٠٠ د.إ',
    from200: '٢٠٠–٤٠٠ د.إ',
    over400: 'أكثر من ٤٠٠ د.إ',
    loadingMore: 'تحميل المزيد…',
  },
} as const;

export type OffersCopy = (typeof copy)['en'];

export function useOffersCopy(): OffersCopy {
  const locale = useLocaleStore((state) => state.locale);
  return copy[locale] as OffersCopy;
}
