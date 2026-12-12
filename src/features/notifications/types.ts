import type { LucideIcon } from 'lucide-react-native';

export type NotificationCategory =
  | 'visits'
  | 'health'
  | 'offers'
  | 'rewards'
  | 'account'
  | 'ai'
  | 'service';

export type NotificationChannel = 'push' | 'local' | 'in-app' | 'sms' | 'email';

export type NotificationPriority = 'low' | 'default' | 'high' | 'urgent';

export type NotificationTypeKey =
  | 'visit_confirmed'
  | 'visit_reminder_24h'
  | 'visit_reminder_2h'
  | 'visit_checkin_open'
  | 'visit_rescheduled'
  | 'visit_cancelled'
  | 'visit_completed_points'
  | 'visit_follow_up'
  | 'visit_feedback'
  | 'water_reminder'
  | 'steps_nudge'
  | 'medication_reminder'
  | 'tracker_checkin'
  | 'weekly_health_summary'
  | 'offer_personalized'
  | 'offer_expiring'
  | 'offer_family'
  | 'points_earned'
  | 'tier_upgraded'
  | 'points_expiring'
  | 'membership_card_ready'
  | 'family_member_added'
  | 'family_member_updated'
  | 'family_member_removed'
  | 'transfer_invite_sent'
  | 'transfer_invite_accepted'
  | 'transfer_invite_expired'
  | 'booking_by_family'
  | 'security'
  | 'ai_follow_up'
  | 'transport_assigned'
  | 'coordinator_assigned'
  | 'announcements';

export type NotificationActionId =
  | 'directions'
  | 'reschedule'
  | 'show_card'
  | 'add_water_250'
  | 'snooze_30'
  | 'snooze_10'
  | 'taken'
  | 'view_offer'
  | 'rate_visit'
  | 'call_driver'
  | 'ai_better'
  | 'ai_same'
  | 'ai_worse'
  | 'book_follow_up'
  | 'open_settings';

export type NotificationAction = {
  id: NotificationActionId;
  labelKey: string;
};

export type NotificationMember = {
  id: string;
  name: string;
  firstName: string;
  photoUrl?: string | null;
  isSelf?: boolean;
};

export type NotificationItem = {
  id: string;
  type: NotificationTypeKey;
  category: NotificationCategory;
  memberId: string;
  member: NotificationMember;
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
  data: Record<string, unknown>;
  route: string;
  params?: Record<string, string>;
  imageUrl?: string | null;
  priority: NotificationPriority;
  actions?: NotificationAction[];
  readAt: string | null;
  createdAt: string;
  expiresAt?: string | null;
  pinned?: boolean;
  celebration?: boolean;
};

export type NotificationCatalogEntry = {
  key: NotificationTypeKey;
  category: NotificationCategory;
  defaultEnabled: boolean;
  channels: NotificationChannel[];
  priority: NotificationPriority;
  deepLink: string;
  canDisable: boolean;
  icon: LucideIcon;
};

export type ReminderOffset = '24h' | '2h' | '1h' | '30m';

export type OfferFrequency = 'weekly_digest' | 'up_to_2' | 'big_only';

export type WaterSound = 'soft_drop' | 'default' | 'silent';

export type OfferInterest =
  | 'dental'
  | 'eye'
  | 'checkups'
  | 'pediatrics'
  | 'maternity'
  | 'physio'
  | 'dermatology';

export type TypePreference = {
  type: NotificationTypeKey;
  enabled: boolean;
  channels: NotificationChannel[];
  options: Record<string, unknown>;
};

export type MemberNotificationPreferences = {
  memberId: string;
  types: TypePreference[];
  /** Owner receives this member's visit reminders too */
  mirrorVisitsToOwner: boolean;
};

export type AccountNotificationSettings = {
  accountId: string;
  quietHoursEnabled: boolean;
  quietStart: string;
  quietEnd: string;
  timezone: string;
  offerFrequency: OfferFrequency;
  interests: OfferInterest[];
  nearbyOnly: boolean;
  channels: {
    push: boolean;
    sms: boolean;
    email: boolean;
    whatsapp: boolean;
  };
  showDetailsOnLockScreen: boolean;
  marketingConsent: boolean;
  appointmentReminders: boolean;
  reminderOffsets: ReminderOffset[];
  checkinTips: boolean;
  followUpReminders: boolean;
  visitFeedback: boolean;
  waterEnabled: boolean;
  waterIntervalHours: number;
  waterWakeTime: string;
  waterSleepTime: string;
  waterSkipIfGoal: boolean;
  waterSound: WaterSound;
  stepsNudgeEnabled: boolean;
  stepsNudgeTime: string;
  medicationEnabled: boolean;
  trackerCheckinEnabled: boolean;
  weeklySummaryEnabled: boolean;
  offersEnabled: boolean;
  offerExpiringEnabled: boolean;
  pointsEarned: boolean;
  tierUpdates: boolean;
  pointsExpiring: boolean;
  aiFollowUp: boolean;
  transportUpdates: boolean;
  announcements: boolean;
  familyChanges: boolean;
  invites: boolean;
};

export type NotificationsPage = {
  items: NotificationItem[];
  nextCursor: string | null;
  unreadByCategory: Record<NotificationCategory | 'all', number>;
  upNext: NotificationItem | null;
};

export type UnreadCountPayload = {
  total: boolean | number;
  count: number;
};

export type DeviceRegistration = {
  token: string;
  platform: 'ios' | 'android' | 'web';
  deviceId: string;
  appVersion: string;
  locale: string;
  timezone: string;
};

export type PermissionStatus = 'undetermined' | 'granted' | 'denied' | 'provisional';

export const PAGE_SIZE = 20;

export const FILTER_CATEGORIES: Array<NotificationCategory | 'all'> = [
  'all',
  'visits',
  'health',
  'offers',
  'rewards',
  'account',
];
