import 'fake-indexeddb/auto';
import { describe, expect, it, beforeEach } from 'vitest';
import { calendar30, chartRange, liftHistory, rapidLoss, stepSeries, waistSeries, weightSeries } from './progress';
import { exportData, importData, parseBackup, parseImportHash } from './backup';
import { db } from './db';
import { addDays } from './dates';
import { DEFAULT_PROFILE as P } from '../data/program';
import { emptyDayLog, type DayLog, type SetLog } from './types';

const START = P.startDate;
const d = (n: number) => addDays(START, n - 1);
const day = (n: number, extra: Partial<DayLog>): DayLog => ({ ...emptyDayLog(d(n)), ...extra });

describe('grafik', () => {
  it('chartRange minimal 30 hari, lalu ikut hari ini', () => {
    expect(chartRange(START, d(3))).toHaveLength(30);
    expect(chartRange(START, d(40))).toHaveLength(40);
  });
  it('weightSeries: titik harian + rata-rata 7 hari', () => {
    const s = weightSeries([day(1, { weightKg: 84 }), day(3, { weightKg: 83 })], chartRange(START, d(1)));
    expect(s[0]).toEqual({ date: d(1), weight: 84, avg: undefined });
    expect(s[2].avg).toBe(83.5);
    expect(s[1].weight).toBeUndefined();
  });
  it('waistSeries: satu titik per minggu', () => {
    const s = waistSeries([day(1, { waistCm: 95 }), day(2, { waistCm: 94 }), day(15, { waistCm: 92 })]);
    // hari 1 = Minggu 6 Des, hari 2–3 = minggu berikutnya
    const t = waistSeries([day(1, { waistCm: 95 }), day(2, { waistCm: 94 }), day(3, { waistCm: 93.5 }), day(15, { waistCm: 92 })]);
    expect(t.map((p) => p.waist)).toEqual([95, 93.5, 92]);
    expect(s.at(-1)?.waist).toBe(92);
  });
  it('stepSeries memakai target dari jadwal', () => {
    const s = stepSeries([day(1, { steps: 9000 })], [d(1), d(2)], START);
    expect(s[0].target).toBeGreaterThan(0);
    expect(s[0].hit).toBe(s[0].steps >= s[0].target);
    expect(s[1].steps).toBe(0);
  });
  it('calendar30 menghitung misi selesai', () => {
    const c = calendar30(P, [day(1, { mainMissionDone: true, noSugaryDrink: true })], d(2));
    expect(c).toHaveLength(30);
    expect(c[0].done).toBe(2);
    expect(c[1].future).toBe(false);
    expect(c[2].future).toBe(true);
  });
  it('liftHistory: set terberat dan volume per tanggal', () => {
    const s = (date: string, setIndex: number, weightKg: number, reps: number, done = true): SetLog => ({
      date, session: 'FBA', exercise: 'Goblet Squat', setIndex, weightKg, reps, done,
    });
    const h = liftHistory([s(d(1), 0, 10, 12), s(d(1), 1, 12, 10), s(d(3), 0, 14, 8), s(d(3), 1, 20, 8, false)]);
    expect(h.get('Goblet Squat')).toEqual([
      { date: d(1), topKg: 12, topReps: 10, sets: 2, volume: 240 },
      { date: d(3), topKg: 14, topReps: 8, sets: 1, volume: 112 },
    ]);
  });
});

describe('batasan kesehatan: turun terlalu cepat', () => {
  const weights = (perDay: number) => Array.from({ length: 21 }, (_, i) => day(i + 1, { weightKg: 85 - perDay * i }));
  it('tidak ada peringatan di minggu pertama', () => {
    expect(rapidLoss(weights(0.5), START, d(7))).toBeUndefined();
  });
  it('peringatan kalau rata-rata 7 hari turun > 1,5 kg/minggu', () => {
    expect(rapidLoss(weights(0.3), START, d(14))).toBeCloseTo(2.1);
  });
  it('turun wajar tidak memicu peringatan', () => {
    expect(rapidLoss(weights(0.1), START, d(14))).toBeUndefined();
  });
});

describe('import Shortcuts', () => {
  const today = '2026-12-07';
  it('bukan route import', () => {
    expect(parseImportHash('', today)).toBeNull();
    expect(parseImportHash('#/misi', today)).toBeNull();
  });
  it('parameter lengkap', () => {
    expect(parseImportHash('#/import?date=2026-12-06&steps=8234&weight=82.4', today)).toEqual({
      date: '2026-12-06', steps: 8234, weightKg: 82.4, errors: [],
    });
  });
  it('tanggal default hari ini, format angka Indonesia', () => {
    expect(parseImportHash('#/import?steps=8.234&weight=82,4', today)).toEqual({ date: today, steps: 8234, weightKg: 82.4, errors: [] });
    expect(parseImportHash('#/import?steps=8234.0', today)?.steps).toBe(8234);
  });
  it('nilai di luar batas ditolak', () => {
    const r = parseImportHash('#/import?date=2026-13-40&steps=200000&weight=12', today)!;
    expect(r.date).toBe(today);
    expect(r.steps).toBeUndefined();
    expect(r.weightKg).toBeUndefined();
    expect(r.errors).toHaveLength(3);
  });
  it('tanggal di masa depan ditolak', () => {
    expect(parseImportHash('#/import?date=2026-12-08&steps=10', today)!.date).toBe(today);
  });
});

describe('export / import JSON', () => {
  beforeEach(async () => {
    await Promise.all([db.profile.clear(), db.days.clear(), db.sets.clear(), db.seen.clear()]);
  });
  it('bolak-balik mengembalikan data yang sama', async () => {
    await db.profile.put({ id: 'me', ...P, onboardedAt: 'x' });
    await db.days.put(day(1, { steps: 5000 }));
    await db.sets.add({ date: d(1), session: 'FBA', exercise: 'Goblet Squat', setIndex: 0, weightKg: 10, reps: 12, done: true });
    await db.seen.put({ id: 'level:2', seenAt: 'x' });
    const text = JSON.stringify(await exportData());
    await db.days.put(day(2, { steps: 1 }));
    const r = parseBackup(text);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    await importData(r.backup);
    expect(await db.days.count()).toBe(1);
    expect((await db.days.get(d(1)))?.steps).toBe(5000);
    expect(await db.sets.count()).toBe(1);
    expect(await db.seen.get('level:2')).toBeTruthy();
  });
  it('validasi menolak file asing atau versi lebih baru', () => {
    expect(parseBackup('bukan json').ok).toBe(false);
    expect(parseBackup('{"app":"lain"}').ok).toBe(false);
    expect(parseBackup(JSON.stringify({ app: 'fitquest', schemaVersion: 99, profile: [], days: [], sets: [], seen: [] })).ok).toBe(false);
    expect(parseBackup(JSON.stringify({ app: 'fitquest', schemaVersion: 1, profile: [], days: [{ date: 'x' }], sets: [], seen: [] })).ok).toBe(false);
    expect(parseBackup(JSON.stringify({ app: 'fitquest', schemaVersion: 1, profile: [], days: [], sets: [], seen: [] })).ok).toBe(true);
  });
});

describe('import dari teks clipboard', () => {
  it('menemukan URL di dalam teks', async () => {
    const { parseImportText } = await import('./backup');
    expect(parseImportText('https://x.github.io/FitQuest/#/import?steps=5000', '2026-12-07')?.steps).toBe(5000);
    expect(parseImportText('halo', '2026-12-07')).toBeNull();
  });
});
