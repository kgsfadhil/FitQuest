import { useEffect, useRef } from 'react';
import { elapsedMs, useTimers } from '../lib/timers';
import { sounds } from '../lib/audio';
import { hiitState, HIIT_PHASES } from '../lib/workout';

type WakeLockSentinelLike = { release: () => Promise<void>; released?: boolean };

/**
 * Mesin timer global (tanpa UI): bunyi saat istirahat selesai, target cardio tercapai,
 * dan pergantian fase HIIT; plus menjaga layar tetap menyala selama timer jalan.
 */
export default function TimerEngine() {
  const cardioNotified = useRef(new Set<string>());
  const hiitPhase = useRef(new Map<string, number>());
  const wake = useRef<WakeLockSentinelLike | null>(null);

  useEffect(() => {
    const tick = () => {
      const { rest, watches, finishRest, clearRest, pauseWatch, seekWatch } = useTimers.getState();
      const now = Date.now();

      if (rest && !rest.finishedAt && now >= rest.endAt) {
        sounds.restDone();
        finishRest();
      } else if (rest?.finishedAt && now - rest.finishedAt > 4000) {
        clearRest();
      }

      let anyRunning = !!rest && !rest.finishedAt;
      for (const [key, w] of Object.entries(watches)) {
        if (w.startedAt == null) continue;
        anyRunning = true;
        const sec = elapsedMs(w, now) / 1000;
        if (w.kind === 'cardio') {
          if (sec >= w.targetSec && !cardioNotified.current.has(key)) {
            cardioNotified.current.add(key);
            sounds.targetReached();
          }
        } else {
          const st = hiitState(sec);
          const last = hiitPhase.current.get(key);
          if (last !== undefined && last !== st.index) {
            if (st.phase.kind === 'fast') sounds.fast();
            else if (st.phase.kind === 'done') sounds.finished();
            else sounds.slow();
          }
          hiitPhase.current.set(key, st.index);
          if (st.index >= HIIT_PHASES.length) {
            pauseWatch(key);
            seekWatch(key, HIIT_PHASES.reduce((s, p) => s + p.sec, 0));
          }
        }
      }

      // Wake lock (iOS 18.4+ di PWA). Gagal diam-diam di versi lama.
      const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<WakeLockSentinelLike> } };
      if (anyRunning && (!wake.current || wake.current.released) && nav.wakeLock && document.visibilityState === 'visible') {
        wake.current = { release: async () => {}, released: false }; // cegah request ganda
        nav.wakeLock.request('screen').then((s) => (wake.current = s)).catch(() => (wake.current = null));
      } else if (!anyRunning && wake.current && !wake.current.released) {
        void wake.current.release().catch(() => {});
        wake.current = null;
      }
    };
    const t = setInterval(tick, 250);
    return () => clearInterval(t);
  }, []);

  return null;
}
