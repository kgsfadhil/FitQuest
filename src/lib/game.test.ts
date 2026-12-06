import { describe, expect, it } from 'vitest';
import { computeGame, levelFromXp, stageFor, xpForLevel, weightAvg7 } from './game';
import { DEFAULT_PROFILE as P } from '../data/program';
import { addDays } from './dates';
import { emptyDayLog, type DayLog, type SetLog } from './types';

const START = P.startDate;
const d = (n: number) => addDays(START, n - 1); // hari ke-n
const main = (n: number, extra: Partial<DayLog> = {}): DayLog => ({ ...emptyDayLog(d(n)), mainMissionDone: true, ...extra });
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

describe('level', () => {
  it('rumus 25 × L × (L − 1)', () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(5)).toBe(500);
    expect(xpForLevel(10)).toBe(2250);
    expect(xpForLevel(15)).toBe(5250);
  });
  it('levelFromXp', () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(49)).toBe(1);
    expect(levelFromXp(50)).toBe(2);
    expect(levelFromXp(499)).toBe(4);
    expect(levelFromXp(500)).toBe(5);
    expect(levelFromXp(5250)).toBe(15);
  });
});

describe('tahap karakter', () => {
  it('butuh level DAN jumlah sesi', () => {
    expect(stageFor(3, 10, false)).toBe(1);
    expect(stageFor(4, 5, false)).toBe(1);
    expect(stageFor(4, 6, false)).toBe(2);
    expect(stageFor(7, 12, false)).toBe(3);
    expect(stageFor(10, 30, false)).toBe(3);
    expect(stageFor(11, 18, false)).toBe(4);
    expect(stageFor(15, 39, false)).toBe(4);
    expect(stageFor(15, 39, true)).toBe(5);
    expect(stageFor(15, 40, false)).toBe(5);
  });
});

describe('streak & Streak Freeze', () => {
  it('bertambah tiap misi utama selesai, hari ini yang belum selesai tidak memutus', () => {
    const g = computeGame(P, range(1, 5).map((n) => main(n)), [], d(6));
    expect(g.streak).toBe(5);
  });
  it('satu hari terlewat dipakai freeze, terlewat lagi di blok yang sama memutus streak', () => {
    const days = [main(1), main(2), /* 3 terlewat */ main(4), /* 5 terlewat */ main(6)];
    const g = computeGame(P, days, [], d(6));
    expect(g.freezesUsed).toEqual([d(3)]);
    expect(g.streak).toBe(1);
    expect(g.bestStreak).toBe(3);
  });
  it('freeze baru tiap 7 hari dan tidak menumpuk', () => {
    const days = range(1, 10).filter((n) => n !== 3 && n !== 9).map((n) => main(n));
    const g = computeGame(P, days, [], d(10));
    expect(g.freezesUsed).toEqual([d(3), d(9)]);
    expect(g.streak).toBe(8);
    expect(g.freezeAvailable).toBe(0); // blok 2 (hari 8–14) sudah terpakai
    expect(computeGame(P, range(1, 10).map((n) => main(n)), [], d(10)).freezeAvailable).toBe(1);
  });
  it('freeze tidak dipakai kalau streak masih 0', () => {
    const g = computeGame(P, [main(3)], [], d(4));
    expect(g.freezesUsed).toEqual([]);
  });
  it('bonus streak 7 hari +50 sekali saja', () => {
    const days = range(1, 7).map((n) => main(n));
    const g = computeGame(P, days, [], d(7));
    expect(g.bonusXp.filter((b) => b.reason.startsWith('Streak'))).toEqual([{ date: d(7), xp: 50, reason: 'Streak 7 hari' }]);
  });
});

describe('XP total', () => {
  it('menjumlahkan XP misi harian + bonus', () => {
    const g = computeGame(P, [main(2, { noSugaryDrink: true })], [], d(2));
    // hari 2 (cardio): misi utama 50 + tanpa minuman manis 10
    expect(g.dayXp[d(2)]).toBe(60);
    expect(g.totalXp).toBe(60);
    expect(g.level).toBe(2);
  });
});

describe('boss mingguan', () => {
  it('kalah kalau semua sesi beban & cardio minggu itu selesai (hari rest & bebas tidak wajib)', () => {
    // Minggu 1: hari 1–5 wajib, 6 rest, 7 bebas, 8 rest
    const g = computeGame(P, range(1, 5).map((n) => main(n)), [], d(8));
    expect(g.bosses[0]).toMatchObject({ week: 1, total: 5, done: 5, defeated: true });
    expect(g.badges.boss1).toBe(d(5));
    expect(g.bonusXp.some((b) => b.reason === 'Boss Minggu 1' && b.xp === 100)).toBe(true);
  });
  it('belum kalah kalau satu sesi terlewat', () => {
    const g = computeGame(P, [1, 2, 3, 5].map((n) => main(n)), [], d(8));
    expect(g.bosses[0]).toMatchObject({ done: 4, defeated: false });
    expect(g.badges.boss1).toBeUndefined();
  });
});

describe('badge', () => {
  it('Langkah Pertama, 10K Club, Protein Pro, Tidur Juara', () => {
    const days = range(1, 7).map((n) => ({ ...emptyDayLog(d(n)), proteinG: 150, sleepH: 7.5, steps: n === 4 ? 10_500 : 3000, mainMissionDone: n === 2 }));
    const g = computeGame(P, days, [], d(7));
    expect(g.badges.first).toBe(d(2));
    expect(g.badges.k10).toBe(d(4));
    expect(g.badges.protein7).toBe(d(7));
    expect(g.badges.sleep7).toBe(d(7));
  });
  it('sesi tidak menghitung hari rest', () => {
    const g = computeGame(P, [main(6)], [], d(6));
    expect(g.sessions).toBe(0);
    expect(g.badges.first).toBeUndefined();
  });
  it('badge berat memakai rata-rata 7 hari, bukan angka harian', () => {
    const one = computeGame(P, [{ ...emptyDayLog(d(2)), weightKg: 81.5 }], [], d(2));
    expect(one.badges.minus1).toBeUndefined(); // satu timbangan belum cukup
    const days = [
      { ...emptyDayLog(d(2)), weightKg: 82.4 },
      { ...emptyDayLog(d(4)), weightKg: 81.8 },
      { ...emptyDayLog(d(6)), weightKg: 81.6 },
    ];
    const g = computeGame(P, days, [], d(6));
    expect(weightAvg7(new Map(days.map((x) => [x.date, x])), d(6))).toBeCloseTo(81.93, 1);
    expect(g.badges.minus1).toBe(d(6));
    expect(g.badges.minus3).toBeUndefined();
  });
  it('Angkat Lebih Berat: beban naik dibanding minggu pertama', () => {
    const s = (n: number, kg: number): SetLog => ({ date: d(n), session: 'FBA', exercise: 'Lat Pulldown', setIndex: 0, weightKg: kg, reps: 10, done: true });
    expect(computeGame(P, [], [s(1, 30), s(5, 32.5)], d(10)).badges.heavier).toBeUndefined(); // masih minggu 1
    expect(computeGame(P, [], [s(1, 30), s(9, 32.5)], d(10)).badges.heavier).toBe(d(9));
  });
});

describe('stat & lesu', () => {
  it('stat dalam rentang 0–100', () => {
    const days = range(1, 30).map((n) => main(n, { steps: 12000, proteinG: 150, kcal: 2000, waterMl: 2500, sleepH: 8, noSugaryDrink: true }));
    const g = computeGame(P, days, [], d(30));
    for (const v of Object.values(g.stats)) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(100);
    }
    expect(g.stats.disc).toBe(100);
  });
  it('lesu kalau kemarin misi utama terlewat dan hari ini belum ada misi selesai', () => {
    expect(computeGame(P, [main(1)], [], d(3)).tired).toBe(true);
    expect(computeGame(P, [main(1), { ...emptyDayLog(d(3)), noSugaryDrink: true }], [], d(3)).tired).toBe(false);
    expect(computeGame(P, [main(2)], [], d(3)).tired).toBe(false);
  });
});

import { pendingEvents, maxSeenStage } from './events';

describe('event sekali tampil', () => {
  const g = computeGame(P, range(1, 5).map((n) => main(n, { noSugaryDrink: true, proteinG: 150 })), [], d(8));
  it('menggabungkan beberapa naik level jadi satu event', () => {
    const ev = pendingEvents(g, new Set());
    const lv = ev.find((e) => e.kind === 'level')!;
    expect(lv.id).toBe(`level:${g.level}`);
    expect(lv.covers).toHaveLength(g.level - 1);
  });
  it('tidak muncul lagi setelah dilihat', () => {
    const seen = new Set(pendingEvents(g, new Set()).flatMap((e) => e.covers));
    expect(pendingEvents(g, seen)).toEqual([]);
  });
  it('badge boss dan Langkah Pertama muncul sebagai event', () => {
    const ids = pendingEvents(g, new Set()).map((e) => e.id);
    expect(ids).toContain('badge:first');
    expect(ids).toContain('badge:boss1');
  });
  it('tahap tidak pernah mundur: tahap tertinggi yang pernah dilihat', () => {
    expect(maxSeenStage(new Set())).toBe(1);
    expect(maxSeenStage(new Set(['stage:2', 'stage:3', 'level:9']))).toBe(3);
  });
});
