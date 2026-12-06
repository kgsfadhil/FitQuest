import { describe, expect, it } from 'vitest';
import { getPlanForDate } from './plan';
import { summarizeDay, getMissions } from './missions';
import { emptyDayLog, type DayLog } from './types';
import { DEFAULT_PROFILE, SCHEDULE } from '../data/program';

const P = DEFAULT_PROFILE;
const plan = (date: string) => getPlanForDate(P.startDate, date)!;

describe('jadwal', () => {
  it('punya 30 hari berurutan dengan tanggal sesuai spec', () => {
    expect(SCHEDULE).toHaveLength(30);
    SCHEDULE.forEach((d, i) => expect(plan(d.date).programDay).toBe(i + 1));
    expect(plan('2027-01-04').title).toBe('UPPER');
  });
  it('null sebelum tanggal mulai', () => {
    expect(getPlanForDate(P.startDate, '2026-12-05')).toBeNull();
  });
  it('setelah hari 30 mengulang pola Minggu 4', () => {
    const d31 = plan('2027-01-05');
    expect(d31.cycle).toBe(2);
    expect(d31.title).toBe(SCHEDULE[22].title); // hari 23: UPPER
    expect(plan('2027-01-12').title).toBe(SCHEDULE[29].title);
    expect(plan('2027-01-13').title).toBe(SCHEDULE[22].title);
  });
  it('hari rest terdeteksi', () => {
    expect(plan('2026-12-11').isRest).toBe(true);
    expect(plan('2026-12-10').isRest).toBe(false);
  });
});

const perfectLog = (date: string, extra: Partial<DayLog> = {}): DayLog => ({
  ...emptyDayLog(date),
  mainMissionDone: true,
  steps: 7000,
  proteinG: 140,
  kcal: 2000,
  waterMl: 2500,
  sleepH: 7,
  noSugaryDrink: true,
  weightKg: 82.5,
  waistCm: 95,
  ...extra,
});

describe('misi harian', () => {
  it('Senin punya misi timbang, Minggu ukur pinggang, Selasa tidak keduanya', () => {
    const ids = (d: string) => getMissions(plan(d), emptyDayLog(d), P).map((m) => m.id);
    expect(ids('2026-12-07')).toContain('weigh');
    expect(ids('2026-12-13')).toContain('waist');
    expect(ids('2026-12-08')).not.toContain('weigh');
    expect(ids('2026-12-08')).not.toContain('waist');
    expect(ids('2026-12-08')).toHaveLength(7);
  });
  it('hari sempurna latihan (Senin) = 50+20+15+15+10+10+10+5+20 = 155 XP', () => {
    const s = summarizeDay(plan('2026-12-07'), perfectLog('2026-12-07'), P);
    expect(s.perfect).toBe(true);
    expect(s.xp).toBe(155);
  });
  it('bonus langkah ≥ 12.000 menambah 10 XP', () => {
    const s = summarizeDay(plan('2026-12-07'), perfectLog('2026-12-07', { steps: 12000 }), P);
    expect(s.xp).toBe(165);
  });
  it('misi utama hari rest bernilai 30 XP', () => {
    const m = getMissions(plan('2026-12-11'), perfectLog('2026-12-11'), P).find((x) => x.id === 'main')!;
    expect(m.earnedXp).toBe(30);
  });
  it('kalori di luar rentang tidak dapat XP; < 1.500 memunculkan pesan lembut', () => {
    const k = (kcal: number) => getMissions(plan('2026-12-08'), perfectLog('2026-12-08', { kcal }), P).find((x) => x.id === 'kcal')!;
    expect(k(1900).done).toBe(true);
    expect(k(2200).done).toBe(true);
    expect(k(2300).done).toBe(false);
    expect(k(1800).warning).toBeUndefined();
    expect(k(1400).done).toBe(false);
    expect(k(1400).warning).toMatch(/terlalu rendah/);
  });
  it('air selesai di 10 gelas', () => {
    const w = (ml: number) => getMissions(plan('2026-12-08'), perfectLog('2026-12-08', { waterMl: ml }), P).find((x) => x.id === 'water')!;
    expect(w(2250).done).toBe(false);
    expect(w(2500).done).toBe(true);
  });
  it('bonus hari sempurna hilang kalau satu misi belum selesai', () => {
    const s = summarizeDay(plan('2026-12-08'), perfectLog('2026-12-08', { noSugaryDrink: false }), P);
    expect(s.perfect).toBe(false);
    expect(s.xp).toBe(50 + 20 + 15 + 15 + 10 + 10);
  });
});
