import { describe, expect, it } from 'vitest';
import { parseTarget, sessionComplete, summarizeSession, shouldIncreaseWeight, hiitState, nextPhaseStart, HIIT_TOTAL_SEC, fmtClock } from './workout';
import { getPlanForDate } from './plan';
import { EXERCISES, DEFAULT_PROFILE } from '../data/program';
import type { SetLog } from './types';

const plan = (d: string) => getPlanForDate(DEFAULT_PROFILE.startDate, d)!;

const fullSets = (date: string, session: 'FBA' | 'CORE', reps = 12, weightKg = 20): SetLog[] =>
  EXERCISES[session].flatMap((ex) =>
    Array.from({ length: ex.sets! }, (_, i) => ({ date, session, exercise: ex.name, setIndex: i, reps, weightKg, done: true })),
  );

describe('parseTarget', () => {
  it('membaca rentang, satuan detik, dan meter', () => {
    expect(parseTarget('10–12')).toEqual({ low: 10, high: 12, unit: 'reps' });
    expect(parseTarget('10 per sisi')).toEqual({ low: 10, high: 10, unit: 'reps' });
    expect(parseTarget('30–45 dtk')).toEqual({ low: 30, high: 45, unit: 'dtk' });
    expect(parseTarget('30 dtk per sisi')).toEqual({ low: 30, high: 30, unit: 'dtk' });
    expect(parseTarget('30 m')).toEqual({ low: 30, high: 30, unit: 'm' });
  });
});

describe('penyelesaian sesi', () => {
  it('hari 1 (FBA + incline walk) selesai hanya kalau semua set dan cardio selesai', () => {
    const p = plan('2026-12-06');
    const sets = fullSets('2026-12-06', 'FBA');
    expect(sessionComplete(p, sets, [])).toBe(false);
    expect(sessionComplete(p, sets, ['CARDIO'])).toBe(true);
    expect(sessionComplete(p, sets.slice(1), ['CARDIO'])).toBe(false);
  });
  it('hari cardio saja selesai lewat tombol Selesai', () => {
    expect(sessionComplete(plan('2026-12-07'), [], ['CARDIO'])).toBe(true);
  });
  it('hari rest tidak pernah selesai lewat Mode Latihan', () => {
    expect(sessionComplete(plan('2026-12-11'), [], ['REST'])).toBe(false);
  });
});

describe('ringkasan & progresi', () => {
  it('menghitung set dan volume (tanpa plank/detik)', () => {
    const s = summarizeSession(plan('2026-12-06'), fullSets('2026-12-06', 'FBA', 10, 20));
    expect(s.setsTotal).toBe(18);
    expect(s.setsDone).toBe(18);
    // 5 gerakan berbasis repetisi × 3 set × 20 kg × 10 reps
    expect(s.volumeKg).toBe(5 * 3 * 200);
  });
  it('saran naik beban kalau semua set mencapai batas atas', () => {
    const ex = EXERCISES.FBA[1]; // Lat Pulldown 10–12
    expect(shouldIncreaseWeight(ex, 'FBA', fullSets('d', 'FBA', 12))).toBe(true);
    expect(shouldIncreaseWeight(ex, 'FBA', fullSets('d', 'FBA', 11))).toBe(false);
    expect(shouldIncreaseWeight(EXERCISES.FBA[5], 'FBA', fullSets('d', 'FBA', 60))).toBe(false); // plank
  });
});

describe('HIIT', () => {
  it('total 26 menit: 5 + 8×2 + 5', () => expect(HIIT_TOTAL_SEC).toBe(26 * 60));
  it('fase dan putaran benar', () => {
    expect(hiitState(0).phase.kind).toBe('warm');
    expect(hiitState(300).phase).toMatchObject({ kind: 'fast', round: 1 });
    expect(hiitState(330).phase).toMatchObject({ kind: 'slow', round: 1 });
    expect(hiitState(300 + 7 * 120 + 30).phase).toMatchObject({ kind: 'slow', round: 8 });
    expect(hiitState(HIIT_TOTAL_SEC - 1).phase.kind).toBe('cool');
    expect(hiitState(HIIT_TOTAL_SEC).phase.kind).toBe('done');
    expect(nextPhaseStart(10)).toBe(300);
    expect(hiitState(310).remainingSec).toBe(20);
  });
  it('fmtClock', () => {
    expect(fmtClock(90)).toBe('1:30');
    expect(fmtClock(4.2)).toBe('0:05');
  });
});
