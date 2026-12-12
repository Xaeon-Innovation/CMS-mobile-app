import { defaultAccountSettings } from '@/features/notifications/catalog';
import type {
  AccountNotificationSettings,
  MemberNotificationPreferences,
  NotificationItem,
  NotificationMember,
} from '@/features/notifications/types';

const me: NotificationMember = {
  id: 'member-layla',
  name: 'Layla Hassan',
  firstName: 'Layla',
  isSelf: true,
};

const omar: NotificationMember = {
  id: 'member-omar',
  name: 'Omar Hassan',
  firstName: 'Omar',
};

const sara: NotificationMember = {
  id: 'member-sara',
  name: 'Sara Hassan',
  firstName: 'Sara',
};

function hoursAgo(hours: number) {
  return new Date(Date.now() - hours * 3600_000).toISOString();
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * 86400_000).toISOString();
}

function tomorrowAt(h: number, m: number) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}

export const notificationMembersFixture: NotificationMember[] = [me, omar, sara];

export const notificationsFixture: NotificationItem[] = [
  {
    id: 'n-up-next',
    type: 'visit_reminder_24h',
    category: 'visits',
    memberId: me.id,
    member: me,
    titleEn: 'Tomorrow 10:30 · Dermatology',
    titleAr: 'غداً ١٠:٣٠ · جلدية',
    bodyEn: 'Palm Crest · leave by 9:50 to arrive on time',
    bodyAr: 'بالم كرست · اخرج بحلول ٩:٥٠ للوصول في الوقت',
    data: { visitId: 'visit-tomorrow', startsAt: tomorrowAt(10, 30), hospital: 'Palm Crest' },
    route: '/visit/[id]',
    params: { id: 'visit-tomorrow' },
    priority: 'high',
    actions: [
      { id: 'directions', labelKey: 'directions' },
      { id: 'reschedule', labelKey: 'reschedule' },
    ],
    readAt: null,
    createdAt: hoursAgo(1),
    pinned: true,
  },
  {
    id: 'n-tier',
    type: 'tier_upgraded',
    category: 'rewards',
    memberId: me.id,
    member: me,
    titleEn: "You're now Gold",
    titleAr: 'أصبحت ذهبياً',
    bodyEn: 'New perks unlocked on your membership.',
    bodyAr: 'مزايا جديدة فُتحت في عضويتك.',
    data: { tier: 'gold' },
    route: '/profile',
    priority: 'high',
    readAt: null,
    createdAt: hoursAgo(3),
    celebration: true,
  },
  {
    id: 'n-water',
    type: 'water_reminder',
    category: 'health',
    memberId: me.id,
    member: me,
    titleEn: 'Time for a glass of water',
    titleAr: 'حان وقت كوب ماء',
    bodyEn: 'You are 1,000 ml away from today’s goal.',
    bodyAr: 'تبعد ١٠٠٠ مل عن هدف اليوم.',
    data: {},
    route: '/trackers',
    priority: 'default',
    actions: [
      { id: 'add_water_250', labelKey: 'add_water_250' },
      { id: 'snooze_30', labelKey: 'snooze_30' },
    ],
    readAt: null,
    createdAt: hoursAgo(4),
  },
  {
    id: 'n-offer',
    type: 'offer_personalized',
    category: 'offers',
    memberId: me.id,
    member: me,
    titleEn: '30% off skin check',
    titleAr: 'خصم ٣٠٪ على فحص الجلد',
    bodyEn: 'Matched to your recent Dermatology visits at Clemenceau.',
    bodyAr: 'مناسب لزياراتك الأخيرة في الجلدية عند كليمنصو.',
    data: { offerId: 'offer-skin' },
    route: '/offer/[id]',
    params: { id: 'offer-skin' },
    imageUrl:
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=200&q=80',
    priority: 'low',
    actions: [{ id: 'view_offer', labelKey: 'view_offer' }],
    readAt: null,
    createdAt: hoursAgo(6),
  },
  {
    id: 'n-family-offer',
    type: 'offer_family',
    category: 'offers',
    memberId: sara.id,
    member: sara,
    titleEn: 'Free eye exam for kids',
    titleAr: 'فحص عيون مجاني للأطفال',
    bodyEn: 'Good for Sara — ages 4–12 at Clemenceau.',
    bodyAr: 'مناسب لسارة — أعمار ٤–١٢ في كليمنصو.',
    data: { offerId: 'offer-vision' },
    route: '/offer/[id]',
    params: { id: 'offer-vision' },
    imageUrl:
      'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=200&q=80',
    priority: 'low',
    actions: [{ id: 'view_offer', labelKey: 'view_offer' }],
    readAt: hoursAgo(2),
    createdAt: hoursAgo(20),
  },
  {
    id: 'n-points',
    type: 'visit_completed_points',
    category: 'visits',
    memberId: me.id,
    member: me,
    titleEn: '+40 points added',
    titleAr: '+٤٠ نقطة أُضيفت',
    bodyEn: "For Layla's Dermatology visit at Palm Crest.",
    bodyAr: 'لزيارة ليلى في الجلدية عند بالم كرست.',
    data: { points: 40 },
    route: '/profile',
    priority: 'default',
    readAt: hoursAgo(5),
    createdAt: daysAgo(1),
  },
  {
    id: 'n-feedback',
    type: 'visit_feedback',
    category: 'visits',
    memberId: me.id,
    member: me,
    titleEn: 'How was your visit?',
    titleAr: 'كيف كانت زيارتك؟',
    bodyEn: 'Rate your Dermatology consult at Palm Crest.',
    bodyAr: 'قيّم استشارة الجلدية في بالم كرست.',
    data: { visitId: 'visit-past-1' },
    route: '/visit/[id]',
    params: { id: 'visit-past-1' },
    priority: 'low',
    actions: [{ id: 'rate_visit', labelKey: 'rate_visit' }],
    readAt: null,
    createdAt: daysAgo(1),
  },
  {
    id: 'n-med',
    type: 'medication_reminder',
    category: 'health',
    memberId: me.id,
    member: me,
    titleEn: 'Vitamin D',
    titleAr: 'فيتامين د',
    bodyEn: '1 tablet · evening dose',
    bodyAr: 'قرص واحد · جرعة المساء',
    data: { medId: 'med-vitd' },
    route: '/trackers',
    priority: 'high',
    actions: [
      { id: 'taken', labelKey: 'taken' },
      { id: 'snooze_10', labelKey: 'snooze_10' },
    ],
    readAt: hoursAgo(8),
    createdAt: daysAgo(1),
  },
  {
    id: 'n-ai',
    type: 'ai_follow_up',
    category: 'ai',
    memberId: me.id,
    member: me,
    titleEn: 'How is your headache today?',
    titleAr: 'كيف هو صداعك اليوم؟',
    bodyEn: 'Quick check-in after your AI assessment.',
    bodyAr: 'متابعة سريعة بعد فحصك الذكي.',
    data: { assessmentId: 'ai-1' },
    route: '/(tabs)/ai',
    priority: 'default',
    actions: [
      { id: 'ai_better', labelKey: 'ai_better' },
      { id: 'ai_same', labelKey: 'ai_same' },
      { id: 'ai_worse', labelKey: 'ai_worse' },
    ],
    readAt: null,
    createdAt: daysAgo(2),
  },
  {
    id: 'n-transport',
    type: 'transport_assigned',
    category: 'service',
    memberId: me.id,
    member: me,
    titleEn: 'Your driver Ahmed is assigned',
    titleAr: 'تم تعيين سائقك أحمد',
    bodyEn: 'Pickup at 9:30 · white Camry · ETA 12 min',
    bodyAr: 'الاستلام ٩:٣٠ · كامري بيضاء · الوصول خلال ١٢ د',
    data: { phone: '+971501111111', visitId: 'visit-tomorrow' },
    route: '/visit/[id]',
    params: { id: 'visit-tomorrow' },
    priority: 'high',
    actions: [{ id: 'call_driver', labelKey: 'call_driver' }],
    readAt: hoursAgo(1),
    createdAt: hoursAgo(2),
  },
  {
    id: 'n-security',
    type: 'security',
    category: 'account',
    memberId: me.id,
    member: me,
    titleEn: 'New login on another device',
    titleAr: 'تسجيل دخول جديد من جهاز آخر',
    bodyEn: 'iPhone · Dubai · just now. If this wasn’t you, secure your account.',
    bodyAr: 'آيفون · دبي · الآن. إن لم يكن أنت، أمّن حسابك.',
    data: {},
    route: '/profile',
    priority: 'urgent',
    readAt: null,
    createdAt: daysAgo(3),
  },
  {
    id: 'n-family',
    type: 'family_member_added',
    category: 'account',
    memberId: omar.id,
    member: omar,
    titleEn: 'Omar joined your family',
    titleAr: 'انضم عمر إلى عائلتك',
    bodyEn: 'His membership card is ready to show at reception.',
    bodyAr: 'بطاقته جاهزة للعرض في الاستقبال.',
    data: {},
    route: '/family',
    priority: 'default',
    readAt: daysAgo(2),
    createdAt: daysAgo(4),
  },
  {
    id: 'n-follow',
    type: 'visit_follow_up',
    category: 'visits',
    memberId: me.id,
    member: me,
    titleEn: 'Time to book your follow-up',
    titleAr: 'حان وقت حجز المتابعة',
    bodyEn: 'Dermatology recommended a review in 2 weeks.',
    bodyAr: 'أوصت الجلدية بمتابعة خلال أسبوعين.',
    data: { specialtyId: 'derm' },
    route: '/book/who',
    priority: 'default',
    actions: [{ id: 'book_follow_up', labelKey: 'book_follow_up' }],
    readAt: daysAgo(3),
    createdAt: daysAgo(5),
  },
  {
    id: 'n-steps',
    type: 'steps_nudge',
    category: 'health',
    memberId: me.id,
    member: me,
    titleEn: "You're 1,800 steps away",
    titleAr: 'تبعد ١٬٨٠٠ خطوة',
    bodyEn: 'A short evening walk will hit today’s goal.',
    bodyAr: 'نزهة قصيرة مساءً ستبلغ هدف اليوم.',
    data: {},
    route: '/trackers',
    priority: 'low',
    readAt: daysAgo(4),
    createdAt: daysAgo(6),
  },
  {
    id: 'n-weekly',
    type: 'weekly_health_summary',
    category: 'health',
    memberId: me.id,
    member: me,
    titleEn: 'Your week in health',
    titleAr: 'أسبوعك في الصحة',
    bodyEn: 'Steps on track · 4-day water streak · sleep avg 7h 10m',
    bodyAr: 'الخطوات جيدة · سلسلة ماء ٤ أيام · نوم متوسط ٧س ١٠د',
    data: {},
    route: '/trackers',
    priority: 'low',
    readAt: daysAgo(5),
    createdAt: daysAgo(7),
  },
  {
    id: 'n-expiring',
    type: 'offer_expiring',
    category: 'offers',
    memberId: me.id,
    member: me,
    titleEn: 'Saved offer ends in 3 days',
    titleAr: 'عرضك المحفوظ ينتهي خلال ٣ أيام',
    bodyEn: 'Family dental cleaning at Al Zahra.',
    bodyAr: 'تنظيف أسنان عائلي في الزهراء.',
    data: { offerId: 'offer-dental' },
    route: '/offer/[id]',
    params: { id: 'offer-dental' },
    priority: 'default',
    actions: [{ id: 'view_offer', labelKey: 'view_offer' }],
    readAt: daysAgo(1),
    createdAt: daysAgo(2),
  },
  {
    id: 'n-cancelled',
    type: 'visit_cancelled',
    category: 'visits',
    memberId: omar.id,
    member: omar,
    titleEn: 'Visit cancelled by hospital',
    titleAr: 'أُلغيت الزيارة من المستشفى',
    bodyEn: "Omar's Cardiology slot on Oct 12 was cancelled. Reschedule when ready.",
    bodyAr: 'أُلغي موعد قلب عمر في ١٢ أكتوبر. أعد الجدولة متى شئت.',
    data: { visitId: 'visit-cancelled-1' },
    route: '/visit/[id]',
    params: { id: 'visit-cancelled-1' },
    priority: 'urgent',
    readAt: daysAgo(6),
    createdAt: daysAgo(8),
  },
  {
    id: 'n-card',
    type: 'membership_card_ready',
    category: 'rewards',
    memberId: sara.id,
    member: sara,
    titleEn: "Sara's card is ready",
    titleAr: 'بطاقة سارة جاهزة',
    bodyEn: 'Show it at reception for fast check-in.',
    bodyAr: 'أظهرها في الاستقبال للتسجيل السريع.',
    data: {},
    route: '/card',
    priority: 'default',
    readAt: daysAgo(7),
    createdAt: daysAgo(10),
  },
];

let inboxState = [...notificationsFixture];
let settingsState: AccountNotificationSettings = defaultAccountSettings();
let memberPrefsState: MemberNotificationPreferences[] = notificationMembersFixture.map((m) => ({
  memberId: m.id,
  mirrorVisitsToOwner: m.id !== me.id,
  types: [],
}));

export function getInboxState() {
  return inboxState;
}

export function setInboxState(next: NotificationItem[]) {
  inboxState = next;
}

export function resetInboxState() {
  inboxState = [...notificationsFixture];
}

export function getSettingsState() {
  return settingsState;
}

export function setSettingsState(next: AccountNotificationSettings) {
  settingsState = next;
}

export function getMemberPrefsState() {
  return memberPrefsState;
}

export function setMemberPrefsState(next: MemberNotificationPreferences[]) {
  memberPrefsState = next;
}
