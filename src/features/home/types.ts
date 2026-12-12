export type TrackerId =
  | 'water'
  | 'steps'
  | 'sleep'
  | 'heart'
  | 'medication'
  | 'bloodSugar'
  | 'mood';

export type HomeMember = {
  id: string;
  firstName: string;
  name: string;
  points: number;
  unreadNotifications: boolean;
};

export type HomeHero = {
  videoUrl: string;
  posterUrl: string;
  headline: string;
  youtubeUrl: string;
};

export type UpcomingVisit = {
  id: string;
  startsAt: string;
  specialty: string;
  hospital: {
    id: string;
    name: string;
    latitude?: number;
    longitude?: number;
  };
  patientName: string;
  relation: 'you' | 'daughter' | 'son' | 'partner' | 'parent';
  specialtyId: string;
};

export type TrackerSetting = {
  id: TrackerId;
  visible: boolean;
  order: number;
  current: number;
  goal: number;
  extra?: string;
};

export type HomePayload = {
  member: HomeMember;
  hero: HomeHero;
  upcomingVisit: UpcomingVisit | null;
  trackers: TrackerSetting[];
};

export type Offer = {
  id: string;
  title: string;
  description: string;
  discountLabel: string | null;
  priceAed: number | null;
  originalPriceAed: number | null;
  hospital: { id: string; name: string };
  specialtyId: string;
  specialtyLabel: string;
  imageUrl: string;
  validUntil: string;
  durationLabel: string;
  pointsBonus: number | null;
  perks: string[];
};
