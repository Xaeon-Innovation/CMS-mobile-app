import type { HomePayload, Offer } from '@/features/home/types';

function tomorrowAt(hours: number, minutes: number) {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

function daysFromNow(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(23, 59, 0, 0);
  return date.toISOString();
}

function novemberThirtieth() {
  const now = new Date();
  const year = now.getMonth() > 10 ? now.getFullYear() + 1 : now.getFullYear();
  return new Date(year, 10, 30, 23, 59, 0, 0).toISOString();
}

const validUntil = novemberThirtieth();
const endingSoon = daysFromNow(8);

export const homeFixture: HomePayload = {
  member: {
    id: 'member-layla',
    firstName: 'Layla',
    name: 'Layla Hassan',
    points: 1240,
    unreadNotifications: true,
  },
  hero: {
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    posterUrl:
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1400&q=80',
    headline: 'Every patient deserves more than a diagnosis.',
    youtubeUrl: 'https://youtu.be/nNFgtVe3J0E',
  },
  upcomingVisit: {
    id: 'visit-tomorrow',
    startsAt: tomorrowAt(10, 30),
    specialty: 'Dermatology consultation',
    hospital: {
      id: 'hosp-cmc',
      name: 'Clemenceau Medical Center',
      latitude: 33.896,
      longitude: 35.482,
    },
    patientName: 'Layla',
    relation: 'you',
    specialtyId: 'derm',
  },
  trackers: [
    { id: 'water', visible: true, order: 0, current: 1500, goal: 2500 },
    { id: 'steps', visible: true, order: 1, current: 6240, goal: 8000, extra: '4.6 km · 248 kcal' },
    { id: 'sleep', visible: true, order: 2, current: 430, goal: 480 },
    { id: 'heart', visible: true, order: 3, current: 72, goal: 100 },
  ],
};

export const offersFixture: Offer[] = [
  {
    id: 'offer-skin',
    title: 'Full skin check with a senior dermatologist',
    description: 'A thorough skin assessment with mole mapping and a written care plan from a senior consultant.',
    discountLabel: '30% off',
    priceAed: 210,
    originalPriceAed: 300,
    hospital: { id: 'hosp-cmc', name: 'Clemenceau' },
    specialtyId: 'checkups',
    specialtyLabel: 'Check-ups',
    imageUrl:
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1400&q=80',
    validUntil,
    durationLabel: '45 min',
    pointsBonus: 40,
    perks: ['Free transportation included', 'Can be used for any family member', 'Digital report within 24 hours'],
  },
  {
    id: 'offer-heart',
    title: 'Heart screening package',
    description: 'ECG, lipid panel, and a cardiologist review designed for members with a family history of heart disease.',
    discountLabel: null,
    priceAed: 299,
    originalPriceAed: 480,
    hospital: { id: 'hosp-medcare', name: 'Medcare' },
    specialtyId: 'checkups',
    specialtyLabel: 'Check-ups',
    imageUrl:
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1400&q=80',
    validUntil,
    durationLabel: '90 min',
    pointsBonus: 80,
    perks: ['Fasting lab included', 'Same-day results', 'Can be used for any family member'],
  },
  {
    id: 'offer-dental',
    title: 'Family dental cleaning',
    description: 'Scaling, polishing, and a hygiene consult for one family member at Al Zahra Dental.',
    discountLabel: 'Free',
    priceAed: 0,
    originalPriceAed: 180,
    hospital: { id: 'hosp-zahra', name: 'Al Zahra' },
    specialtyId: 'dental',
    specialtyLabel: 'Dental',
    imageUrl:
      'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1400&q=80',
    validUntil: endingSoon,
    durationLabel: '40 min',
    pointsBonus: null,
    perks: ['Free transportation included', 'Includes fluoride finish'],
  },
  {
    id: 'offer-eye',
    title: 'Complete eye exam',
    description: 'Vision test, pressure check, and retinal screening with a consultant ophthalmologist.',
    discountLabel: '25% off',
    priceAed: 225,
    originalPriceAed: 300,
    hospital: { id: 'hosp-cmc', name: 'Clemenceau' },
    specialtyId: 'eye',
    specialtyLabel: 'Eye care',
    imageUrl:
      'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=1400&q=80',
    validUntil,
    durationLabel: '50 min',
    pointsBonus: 35,
    perks: ['Contact lens fitting available', 'Can be used for any family member'],
  },
  {
    id: 'offer-maternity',
    title: 'Maternity wellness visit',
    description: 'Obstetric consult, fetal heart check, and nutrition guidance for the second trimester.',
    discountLabel: null,
    priceAed: 420,
    originalPriceAed: 560,
    hospital: { id: 'hosp-medcare', name: 'Medcare' },
    specialtyId: 'maternity',
    specialtyLabel: 'Maternity',
    imageUrl:
      'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1400&q=80',
    validUntil,
    durationLabel: '60 min',
    pointsBonus: 90,
    perks: ['Partner welcome', 'Prenatal pack included'],
  },
  {
    id: 'offer-physio',
    title: 'Sports physio session',
    description: 'Assessment and hands-on treatment for sports or posture-related pain with a senior physiotherapist.',
    discountLabel: '20% off',
    priceAed: 160,
    originalPriceAed: 200,
    hospital: { id: 'hosp-zahra', name: 'Al Zahra' },
    specialtyId: 'physio',
    specialtyLabel: 'Physio',
    imageUrl:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1400&q=80',
    validUntil: endingSoon,
    durationLabel: '55 min',
    pointsBonus: 25,
    perks: ['Home exercise plan', 'Can be used for any family member'],
  },
  {
    id: 'offer-whitening',
    title: 'Teeth whitening package',
    description: 'In-clinic whitening with shade matching and a take-home maintenance kit.',
    discountLabel: null,
    priceAed: 890,
    originalPriceAed: 1200,
    hospital: { id: 'hosp-zahra', name: 'Al Zahra' },
    specialtyId: 'dental',
    specialtyLabel: 'Dental',
    imageUrl:
      'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=1400&q=80',
    validUntil,
    durationLabel: '75 min',
    pointsBonus: 110,
    perks: ['Shade guarantee', 'Take-home kit included'],
  },
  {
    id: 'offer-vision',
    title: 'Children’s vision screening',
    description: 'Age-appropriate eye screening for children aged 4–12 with a pediatric ophthalmology team.',
    discountLabel: 'Free',
    priceAed: 0,
    originalPriceAed: 220,
    hospital: { id: 'hosp-cmc', name: 'Clemenceau' },
    specialtyId: 'eye',
    specialtyLabel: 'Eye care',
    imageUrl:
      'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1400&q=80',
    validUntil,
    durationLabel: '30 min',
    pointsBonus: 20,
    perks: ['Parent report included', 'Can be used for any family member'],
  },
  {
    id: 'offer-prenatal',
    title: 'First trimester panel',
    description: 'Bloodwork panel and obstetric consult covering early pregnancy markers and lifestyle advice.',
    discountLabel: '15% off',
    priceAed: 340,
    originalPriceAed: 400,
    hospital: { id: 'hosp-medcare', name: 'Medcare' },
    specialtyId: 'maternity',
    specialtyLabel: 'Maternity',
    imageUrl:
      'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=1400&q=80',
    validUntil,
    durationLabel: '70 min',
    pointsBonus: 70,
    perks: ['Lab draw on site', 'Free transportation included'],
  },
  {
    id: 'offer-rehab',
    title: 'Post-injury rehab block',
    description: 'Three guided physio sessions focused on mobility and strength after a sprain or strain.',
    discountLabel: null,
    priceAed: 480,
    originalPriceAed: 660,
    hospital: { id: 'hosp-cmc', name: 'Clemenceau' },
    specialtyId: 'physio',
    specialtyLabel: 'Physio',
    imageUrl:
      'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1400&q=80',
    validUntil,
    durationLabel: '3 sessions',
    pointsBonus: 95,
    perks: ['Progress notes shared', 'Can be used for any family member'],
  },
  {
    id: 'offer-executive',
    title: 'Executive annual check-up',
    description: 'Full-day executive screening with imaging, labs, and a consultant physician summary.',
    discountLabel: null,
    priceAed: 1490,
    originalPriceAed: 1890,
    hospital: { id: 'hosp-medcare', name: 'Medcare' },
    specialtyId: 'checkups',
    specialtyLabel: 'Check-ups',
    imageUrl:
      'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=1400&q=80',
    validUntil: endingSoon,
    durationLabel: 'Half day',
    pointsBonus: 200,
    perks: ['Private suite', 'Same-day physician review', 'Free transportation included'],
  },
  {
    id: 'offer-ortho-dental',
    title: 'Orthodontic consult',
    description: 'Specialist assessment with digital scan and a clear treatment roadmap for braces or aligners.',
    discountLabel: '40% off',
    priceAed: 120,
    originalPriceAed: 200,
    hospital: { id: 'hosp-zahra', name: 'Al Zahra' },
    specialtyId: 'dental',
    specialtyLabel: 'Dental',
    imageUrl:
      'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&w=1400&q=80',
    validUntil,
    durationLabel: '35 min',
    pointsBonus: 30,
    perks: ['3D scan included', 'Can be used for any family member'],
  },
];
