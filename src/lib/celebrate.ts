import { create } from 'zustand';

export interface XpFloat {
  id: number;
  xp: number;
  x: number;
  y: number;
}

interface CelebrateState {
  flexKey: number;
  floats: XpFloat[];
  /** Animasi "+XP" dari titik (x, y) ke bar XP, dan karakter melakukan pose flex. */
  celebrate: (xp: number, from?: { x: number; y: number }) => void;
  removeFloat: (id: number) => void;
}

let nextId = 1;

export const useCelebrate = create<CelebrateState>((set, get) => ({
  flexKey: 0,
  floats: [],
  celebrate: (xp, from) => {
    const x = from?.x ?? window.innerWidth / 2;
    const y = from?.y ?? window.innerHeight / 2;
    set({ flexKey: get().flexKey + 1, floats: [...get().floats, { id: nextId++, xp, x, y }] });
  },
  removeFloat: (id) => set({ floats: get().floats.filter((f) => f.id !== id) }),
}));

export const centerOf = (el: Element | null | undefined) => {
  if (!el) return undefined;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};
