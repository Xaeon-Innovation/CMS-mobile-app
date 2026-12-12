import { useTranslation } from 'react-i18next';

import i18n from '@/i18n';
import { useLocaleStore, type Locale } from '@/stores/locale-store';

/** Flat keys used by the UI kit / tab bar — backed by en.json / ar.json via i18next. */
export type StringKey =
  | 'home'
  | 'visits'
  | 'check'
  | 'offers'
  | 'profile'
  | 'seeAll'
  | 'gallery'
  | 'language'
  | 'english'
  | 'arabic'
  | 'typography'
  | 'colors'
  | 'buttons'
  | 'iconButtons'
  | 'pills'
  | 'chips'
  | 'cards'
  | 'sectionHeader'
  | 'avatars'
  | 'inputs'
  | 'stepper'
  | 'toggle'
  | 'empty'
  | 'skeletons'
  | 'sheet'
  | 'trackers'
  | 'displaySample'
  | 'bodySample'
  | 'points'
  | 'primary'
  | 'soft'
  | 'ghost'
  | 'white'
  | 'glass'
  | 'disabled'
  | 'small'
  | 'mist'
  | 'gold'
  | 'grey'
  | 'red'
  | 'glassPill'
  | 'chipVisits'
  | 'chipOffers'
  | 'chipLabs'
  | 'cardTitle'
  | 'cardBody'
  | 'cardPlain'
  | 'cardPlainBody'
  | 'partners'
  | 'emptyTitle'
  | 'emptyBody'
  | 'emptyAction'
  | 'email'
  | 'emailPlaceholder'
  | 'autofilled'
  | 'dashed'
  | 'dashedPlaceholder'
  | 'errorLabel'
  | 'errorMessage'
  | 'openSheet'
  | 'sheetTitle'
  | 'sheetBody'
  | 'close'
  | 'notifications'
  | 'reminders'
  | 'back'
  | 'next';

const KEY_MAP: Record<StringKey, string> = {
  home: 'tabs.home',
  visits: 'tabs.visits',
  check: 'tabs.check',
  offers: 'tabs.offers',
  profile: 'tabs.profile',
  seeAll: 'common.seeAll',
  close: 'common.close',
  back: 'common.back',
  next: 'common.next',
  gallery: 'gallery.gallery',
  language: 'gallery.language',
  english: 'gallery.english',
  arabic: 'gallery.arabic',
  typography: 'gallery.typography',
  colors: 'gallery.colors',
  buttons: 'gallery.buttons',
  iconButtons: 'gallery.iconButtons',
  pills: 'gallery.pills',
  chips: 'gallery.chips',
  cards: 'gallery.cards',
  sectionHeader: 'gallery.sectionHeader',
  avatars: 'gallery.avatars',
  inputs: 'gallery.inputs',
  stepper: 'gallery.stepper',
  toggle: 'gallery.toggle',
  empty: 'gallery.empty',
  skeletons: 'gallery.skeletons',
  sheet: 'gallery.sheet',
  trackers: 'gallery.trackers',
  displaySample: 'gallery.displaySample',
  bodySample: 'gallery.bodySample',
  points: 'gallery.points',
  primary: 'gallery.primary',
  soft: 'gallery.soft',
  ghost: 'gallery.ghost',
  white: 'gallery.white',
  glass: 'gallery.glass',
  disabled: 'gallery.disabled',
  small: 'gallery.small',
  mist: 'gallery.mist',
  gold: 'gallery.gold',
  grey: 'gallery.grey',
  red: 'gallery.red',
  glassPill: 'gallery.glassPill',
  chipVisits: 'gallery.chipVisits',
  chipOffers: 'gallery.chipOffers',
  chipLabs: 'gallery.chipLabs',
  cardTitle: 'gallery.cardTitle',
  cardBody: 'gallery.cardBody',
  cardPlain: 'gallery.cardPlain',
  cardPlainBody: 'gallery.cardPlainBody',
  partners: 'gallery.partners',
  emptyTitle: 'gallery.emptyTitle',
  emptyBody: 'gallery.emptyBody',
  emptyAction: 'gallery.emptyAction',
  email: 'gallery.email',
  emailPlaceholder: 'gallery.emailPlaceholder',
  autofilled: 'gallery.autofilled',
  dashed: 'gallery.dashed',
  dashedPlaceholder: 'gallery.dashedPlaceholder',
  errorLabel: 'gallery.errorLabel',
  errorMessage: 'gallery.errorMessage',
  openSheet: 'gallery.openSheet',
  sheetTitle: 'gallery.sheetTitle',
  sheetBody: 'gallery.sheetBody',
  notifications: 'gallery.notifications',
  reminders: 'gallery.reminders',
};

export function translate(locale: Locale, key: StringKey) {
  return i18n.getFixedT(locale)(KEY_MAP[key]);
}

export function useStrings(): Record<StringKey, string> {
  const locale = useLocaleStore((state) => state.locale);
  const { t, i18n: instance } = useTranslation();
  void locale;
  void instance.language;

  const result = {} as Record<StringKey, string>;
  for (const key of Object.keys(KEY_MAP) as StringKey[]) {
    result[key] = t(KEY_MAP[key]);
  }
  return result;
}
