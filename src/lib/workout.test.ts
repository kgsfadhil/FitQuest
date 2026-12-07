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

import { ALTERNATIVES } from '../data/alternatives';
import { resolveExercise } from './workout';

describe('gerakan alternatif', () => {
  const allExercises = Object.values(EXERCISES).flat();
  it('setiap kunci alternatif cocok dengan gerakan di program', () => {
    const names = new Set(allExercises.map((e) => e.name));
    Object.keys(ALTERNATIVES).forEach((k) => expect(names.has(k), k).toBe(true));
  });
  it('setiap gerakan beban, cardio, dan HIIT punya minimal 2 alternatif', () => {
    allExercises.filter((e) => e.sets || /treadmill|rowing/.test(e.name)).forEach((e) => expect((ALTERNATIVES[e.name] ?? []).length, e.name).toBeGreaterThanOrEqual(2));
  });
  it('resolveExercise memakai nama, reps, dan tips alternatif tapi tetap set & istirahat program', () => {
    const lat = EXERCISES.FBA[1];
    const r = resolveExercise(lat, { 'Lat Pulldown': 'Pull-up negatif' });
    expect(r).toMatchObject({ name: 'Pull-up negatif', reps: '5–8', sets: 3, restSec: 90, slot: 'Lat Pulldown', swapped: true });
    expect(resolveExercise(lat, {}).swapped).toBe(false);
    expect(resolveExercise(lat, { 'Lat Pulldown': 'Nama Asing' }).name).toBe('Lat Pulldown');
  });
  it('slot tetap selesai walau set memakai alternatif (termasuk ganti di tengah sesi)', () => {
    const d = '2026-12-10'; // FBA
    const sets = fullSets(d, 'FBA').map((s) =>
      s.exercise === 'Lat Pulldown' && s.setIndex > 0 ? { ...s, exercise: 'Inverted Row (bar / Smith)', slot: 'Lat Pulldown' } : s,
    );
    expect(sessionComplete(plan(d), sets, [])).toBe(true);
  });
  it('ganti alternatif tidak mengubah volume kalau satuannya tetap repetisi', () => {
    const d = '2026-12-10';
    const base = summarizeSession(plan(d), fullSets(d, 'FBA', 10, 20)).volumeKg;
    const swapped = summarizeSession(plan(d), fullSets(d, 'FBA', 10, 20), { 'Seated Cable Row': 'One-arm Dumbbell Row' }).volumeKg;
    expect(swapped).toBe(base);
  });
});

import { animFor } from '../data/anims';
import { poseAt, solve } from './figure';

describe('animasi contoh gerakan', () => {
  it('setiap gerakan program (kecuali olahraga bebas) dan semua alternatif punya animasi', () => {
    const names = [
      ...Object.entries(EXERCISES).filter(([k]) => k !== 'BEBAS').flatMap(([, v]) => v.map((e) => e.name)),
      ...Object.values(ALTERNATIVES).flat().map((a) => a.name),
    ];
    names.forEach((n) => expect(animFor(n), n).toBeDefined());
  });
  it('pose bisa dihitung tanpa NaN di sepanjang siklus', () => {
    const a = animFor('Goblet Squat / Leg Press')!;
    for (let t = 0; t < 3; t += 0.37) {
      const s = solve(poseAt(a, t));
      Object.values(s).flat().forEach((v) => expect(Number.isFinite(v)).toBe(true));
    }
  });
});

import { HOME_ALTERNATIVES, HOME_DEFAULTS } from '../data/home';
import { swapsFor, homeAlternatives } from './workout';

describe('Mode Rumah', () => {
  const lifts = Object.values(EXERCISES).flat().filter((e) => e.sets);
  it('setiap gerakan beban + cardio + HIIT punya versi rumah', () => {
    [...lifts, EXERCISES.CARDIO[0], EXERCISES.HIIT[0]].forEach((e) => expect(homeAlternatives(e).length, e.name).toBeGreaterThan(0));
  });
  it('semua gerakan rumah punya animasi', () => {
    Object.values(HOME_ALTERNATIVES).flat().forEach((a) => expect(animFor(a.name), a.name).toBeDefined());
  });
  it('mode rumah memakai default rumah, pilihan gym tidak ikut', () => {
    const lat = EXERCISES.FBA.find((e) => e.name === 'Lat Pulldown')!;
    const gym = { trainAt: 'gym' as const, exerciseSwaps: { 'Lat Pulldown': 'Pull-up negatif' } };
    expect(resolveExercise(lat, swapsFor(gym)).name).toBe('Pull-up negatif');
    const home = { ...gym, trainAt: 'home' as const };
    const r = resolveExercise(lat, swapsFor(home));
    expect(r.name).toBe(HOME_DEFAULTS['Lat Pulldown']);
    expect(r.bodyweight).toBe(true);
    // pilih gerakan asli program di mode rumah
    expect(resolveExercise(lat, swapsFor({ ...home, homeSwaps: { 'Lat Pulldown': 'Lat Pulldown' } })).name).toBe('Lat Pulldown');
  });
  it('plank tetap plank di mode rumah', () => {
    const plank = EXERCISES.FBA.find((e) => e.name === 'Plank')!;
    expect(resolveExercise(plank, swapsFor({ trainAt: 'home' })).name).toBe('Plank');
  });
});

describe('sesi tambahan', () => {
  const full = (session: SetLog['session']): SetLog[] =>
    EXERCISES[session].flatMap((ex) => Array.from({ length: ex.sets ?? 0 }, (_, i) => ({ date: 'x', session, exercise: ex.name, setIndex: i, reps: 10, done: true })));
  it('sesi beban tambahan yang lengkap menyelesaikan misi utama di hari cardio', () => {
    const plan = getPlanForDate(DEFAULT_PROFILE.startDate, '2026-12-07')!; // CARDIO 30 menit
    expect(sessionComplete(plan, full('FBB'), [], [])).toBe(false);
    expect(sessionComplete(plan, full('FBB'), [], ['FBB'])).toBe(true);
    expect(sessionComplete(plan, full('FBB').slice(1), [], ['FBB'])).toBe(false);
    expect(sessionComplete(plan, [], ['CARDIO'], [])).toBe(true);
  });
  it('hari rest: sesi tambahan tidak menghitung misi utama', () => {
    const rest = getPlanForDate(DEFAULT_PROFILE.startDate, '2026-12-11')!;
    expect(sessionComplete(rest, full('FBA'), [], ['FBA'])).toBe(false);
  });
});
