import { useLocaleStore } from '@/stores/locale-store';

import type { VisitRelation, VisitStatus } from '@/features/visits/types';

const copy = {
  en: {
    title: 'My visits',
    filterMembers: 'Filter by member',
    allFamily: 'All family',
    me: 'Me',
    calendar: 'Calendar',
    list: 'List',
    upcoming: 'Upcoming',
    history: 'History',
    visitsCount: (n: number) => (n === 1 ? '1 visit' : `${n} visits`),
    bookNew: 'Book a new visit',
    legendUpcoming: 'Upcoming',
    legendPast: 'Past',
    legendOffer: 'With offer',
    emptyTitle: 'No visits yet',
    emptyBody: 'When you book a hospital visit, it will show up here.',
    emptyDay: 'Nothing on this day',
    emptyAction: 'Book a visit',
    completed: (pts: number | null) => (pts != null ? `Completed · +${pts} pts` : 'Completed'),
    cancelled: 'Cancelled',
    noShow: 'No-show',
    you: 'You',
    daughter: 'Daughter',
    son: 'Son',
    partner: 'Spouse',
    parent: 'Parent',
    spouse: 'Spouse',
    sibling: 'Sibling',
    other: 'Other',
    back: 'Back',
    reschedule: 'Reschedule',
    cancel: 'Cancel visit',
    directions: 'Directions',
    addToCalendar: 'Add to calendar',
    confirmCancelTitle: 'Cancel this visit?',
    confirmCancelBody: 'You can always book again later. Points for this visit will not be earned.',
    keepVisit: 'Keep visit',
    confirmCancel: 'Yes, cancel',
    ticket: 'Visit ticket',
    doctor: 'Doctor',
    hospital: 'Hospital',
    patient: 'Patient',
    when: 'When',
    status: 'Status',
    offerApplied: 'Offer applied',
    code: 'Ticket code',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
  },
  ar: {
    title: 'زياراتي',
    filterMembers: 'تصفية حسب العضو',
    allFamily: 'كل العائلة',
    me: 'انا',
    calendar: 'التقويم',
    list: 'القائمة',
    upcoming: 'القادمة',
    history: 'السابقة',
    visitsCount: (n: number) => {
      if (n === 1) return 'زيارة واحدة';
      return `${n} زيارات`;
    },
    bookNew: 'احجز زيارة جديدة',
    legendUpcoming: 'قادمة',
    legendPast: 'سابقة',
    legendOffer: 'مع عرض',
    emptyTitle: 'لا زيارات بعد',
    emptyBody: 'عند حجز زيارة للمستشفى ستظهر هنا.',
    emptyDay: 'لا شيء في هذا اليوم',
    emptyAction: 'احجز زيارة',
    completed: (pts: number | null) => {
      if (pts != null) return `مكتملة · +${pts} نقطة`;
      return 'مكتملة';
    },
    cancelled: 'ملغاة',
    noShow: 'لم يحضر',
    you: 'انت',
    daughter: 'ابنة',
    son: 'ابن',
    partner: 'زوج/زوجة',
    parent: 'والد',
    spouse: 'زوج/زوجة',
    sibling: 'اخ/اخت',
    other: 'اخر',
    back: 'رجوع',
    reschedule: 'اعادة جدولة',
    cancel: 'الغاء الزيارة',
    directions: 'الاتجاهات',
    addToCalendar: 'اضف للتقويم',
    confirmCancelTitle: 'الغاء هذه الزيارة؟',
    confirmCancelBody: 'يمكنك الحجز لاحقا. لن تحتسب نقاط هذه الزيارة.',
    keepVisit: 'الابقاء على الزيارة',
    confirmCancel: 'نعم، الغاء',
    ticket: 'تذكرة الزيارة',
    doctor: 'الطبيب',
    hospital: 'المستشفى',
    patient: 'المريض',
    when: 'الموعد',
    status: 'الحالة',
    offerApplied: 'عرض مطبق',
    code: 'رمز التذكرة',
    prevMonth: 'الشهر السابق',
    nextMonth: 'الشهر التالي',
  },
};

export type VisitsCopy = (typeof copy)['en'];

export function useVisitsCopy(): VisitsCopy {
  const locale = useLocaleStore((state) => state.locale);
  return copy[locale] as VisitsCopy;
}

export function relationLabel(relation: VisitRelation, text: VisitsCopy) {
  return text[relation];
}

export function statusLabel(status: VisitStatus, pointsEarned: number | null, text: VisitsCopy) {
  if (status === 'completed') return text.completed(pointsEarned);
  if (status === 'cancelled') return text.cancelled;
  if (status === 'no_show') return text.noShow;
  return text.upcoming;
}
