import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import type { NotificationCategory, PermissionStatus } from '@/features/notifications/types';

const BANNER_KEY = 'mobadra.notif.permissionBannerDismissed';
const PRIMED_KEY = 'mobadra.notif.permissionPrimed';

type NotificationsUiState = {
  category: NotificationCategory | 'all';
  memberId: string | null;
  permissionStatus: PermissionStatus;
  permissionBannerDismissed: boolean;
  permissionPrimed: boolean;
  primingVisible: boolean;
  primingReason: 'booking' | 'water' | null;
  foregroundBanner: {
    title: string;
    body: string;
    route: string;
    params?: Record<string, string>;
  } | null;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setCategory: (category: NotificationCategory | 'all') => void;
  setMemberId: (memberId: string | null) => void;
  setPermissionStatus: (status: PermissionStatus) => void;
  dismissPermissionBanner: () => Promise<void>;
  markPermissionPrimed: () => Promise<void>;
  openPriming: (reason: 'booking' | 'water') => void;
  closePriming: () => void;
  showForegroundBanner: (banner: NotificationsUiState['foregroundBanner']) => void;
  hideForegroundBanner: () => void;
};

export const useNotificationsStore = create<NotificationsUiState>((set, get) => ({
  category: 'all',
  memberId: null,
  permissionStatus: 'undetermined',
  permissionBannerDismissed: false,
  permissionPrimed: false,
  primingVisible: false,
  primingReason: null,
  foregroundBanner: null,
  hydrated: false,
  hydrate: async () => {
    const [banner, primed] = await Promise.all([
      AsyncStorage.getItem(BANNER_KEY),
      AsyncStorage.getItem(PRIMED_KEY),
    ]);
    set({
      permissionBannerDismissed: banner === '1',
      permissionPrimed: primed === '1',
      hydrated: true,
    });
  },
  setCategory: (category) => set({ category }),
  setMemberId: (memberId) => set({ memberId }),
  setPermissionStatus: (permissionStatus) => set({ permissionStatus }),
  dismissPermissionBanner: async () => {
    await AsyncStorage.setItem(BANNER_KEY, '1');
    set({ permissionBannerDismissed: true });
  },
  markPermissionPrimed: async () => {
    await AsyncStorage.setItem(PRIMED_KEY, '1');
    set({ permissionPrimed: true, primingVisible: false, primingReason: null });
  },
  openPriming: (reason) => {
    if (get().permissionStatus === 'granted') return;
    set({ primingVisible: true, primingReason: reason });
  },
  closePriming: () => set({ primingVisible: false, primingReason: null }),
  showForegroundBanner: (foregroundBanner) => set({ foregroundBanner }),
  hideForegroundBanner: () => set({ foregroundBanner: null }),
}));
