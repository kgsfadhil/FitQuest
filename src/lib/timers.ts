import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface RestTimer {
  endAt: number;
  totalSec: number;
  label: string;
  finishedAt?: number;
}

export interface Stopwatch {
  kind: 'cardio' | 'hiit';
  targetSec: number;
  startedAt: number | null; // null = berhenti
  accMs: number;
}

export const watchKey = (date: string, code: string) => `${date}:${code}`;

export const elapsedMs = (w: Stopwatch | undefined, now = Date.now()): number =>
  !w ? 0 : w.accMs + (w.startedAt != null ? now - w.startedAt : 0);

interface TimerState {
  rest: RestTimer | null;
  watches: Record<string, Stopwatch>;
  startRest: (sec: number, label: string) => void;
  adjustRest: (deltaSec: number) => void;
  clearRest: () => void;
  finishRest: () => void;
  startWatch: (key: string, kind: Stopwatch['kind'], targetSec: number) => void;
  pauseWatch: (key: string) => void;
  resetWatch: (key: string) => void;
  /** Lompat ke waktu tertentu (detik), mempertahankan status jalan/berhenti. */
  seekWatch: (key: string, sec: number) => void;
}

/** Disimpan di localStorage supaya timer tetap benar kalau iOS menutup aplikasi di background. */
export const useTimers = create<TimerState>()(
  persist(
    (set, get) => ({
      rest: null,
      watches: {},
      startRest: (sec, label) => set({ rest: { endAt: Date.now() + sec * 1000, totalSec: sec, label } }),
      adjustRest: (d) => {
        const r = get().rest;
        if (!r || r.finishedAt) return;
        const endAt = Math.max(Date.now(), r.endAt + d * 1000);
        set({ rest: { ...r, endAt, totalSec: Math.max(1, r.totalSec + d) } });
      },
      clearRest: () => set({ rest: null }),
      finishRest: () => {
        const r = get().rest;
        if (r && !r.finishedAt) set({ rest: { ...r, finishedAt: Date.now() } });
      },
      startWatch: (key, kind, targetSec) => {
        const w = get().watches[key] ?? { kind, targetSec, startedAt: null, accMs: 0 };
        if (w.startedAt != null) return;
        set({ watches: { ...get().watches, [key]: { ...w, kind, targetSec, startedAt: Date.now() } } });
      },
      pauseWatch: (key) => {
        const w = get().watches[key];
        if (!w || w.startedAt == null) return;
        set({ watches: { ...get().watches, [key]: { ...w, accMs: elapsedMs(w), startedAt: null } } });
      },
      resetWatch: (key) => {
        const { [key]: _, ...rest } = get().watches;
        void _;
        set({ watches: rest });
      },
      seekWatch: (key, sec) => {
        const w = get().watches[key];
        if (!w) return;
        set({ watches: { ...get().watches, [key]: { ...w, accMs: sec * 1000, startedAt: w.startedAt != null ? Date.now() : null } } });
      },
    }),
    { name: 'fitquest-timers' },
  ),
);
