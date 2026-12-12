import { create } from 'zustand';

type ChromeState = {
  tabBarHidden: boolean;
  setTabBarHidden: (hidden: boolean) => void;
};

export const useChromeStore = create<ChromeState>((set) => ({
  tabBarHidden: false,
  setTabBarHidden: (tabBarHidden) => set({ tabBarHidden }),
}));
