import { create } from 'zustand';
import { todayISO } from './dates';

export type Tab = 'misi' | 'latihan' | 'progres' | 'karakter';

interface UIState {
  tab: Tab;
  settingsOpen: boolean;
  today: string;
  selectedDate: string;
  toast: string | null;
  setTab: (t: Tab) => void;
  setSettingsOpen: (o: boolean) => void;
  setSelectedDate: (d: string) => void;
  refreshToday: () => void;
  showToast: (msg: string, ms?: number) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useUI = create<UIState>((set, get) => ({
  tab: 'misi',
  settingsOpen: false,
  today: todayISO(),
  selectedDate: todayISO(),
  toast: null,
  setTab: (tab) => set({ tab }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  setSelectedDate: (selectedDate) => set({ selectedDate }),
  refreshToday: () => {
    const t = todayISO();
    if (t !== get().today) set({ today: t, selectedDate: t });
  },
  showToast: (msg, ms = 2500) => {
    clearTimeout(toastTimer);
    set({ toast: msg });
    toastTimer = setTimeout(() => set({ toast: null }), ms);
  },
}));
