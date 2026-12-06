// Fungsi murni untuk layar Progres dan batasan kesehatan.
import { addDays, diffDays, weekday } from './dates';
import { weightAvg7 } from './game';
import { getPlanForDate } from './plan';
import { summarizeDay } from './missions';
import { emptyDayLog, type DayLog, type Profile, type SetLog } from './types';

/** Rentang tanggal grafik: dari tanggal mulai sampai hari ini (minimal 30 hari program). */
export function chartRange(startDate: string, today: string): string[] {
  const end = diffDays(startDate, today) >= 29 ? today : addDays(startDate, 29);
  const n = Math.max(0, diffDays(startDate, end)) + 1;
  return Array.from({ length: n }, (_, i) => addDays(startDate, i));
}

export interface WeightPoint {
  date: string;
  weight?: number;
  avg?: number;
}

export function weightSeries(days: DayLog[], dates: string[]): WeightPoint[] {
  const byDate = new Map(days.map((d) => [d.date, d]));
  return dates.map((date) => ({ date, weight: byDate.get(date)?.weightKg, avg: weightAvg7(byDate, date) }));
}

export interface WaistPoint {
  date: string;
  waist: number;
}

/** Satu titik per minggu (Senin–Minggu): catatan pinggang terakhir minggu itu. */
export function waistSeries(days: DayLog[]): WaistPoint[] {
  const byWeek = new Map<string, WaistPoint>();
  for (const d of [...days].sort((a, b) => a.date.localeCompare(b.date))) {
    if (d.waistCm == null) continue;
    const monday = addDays(d.date, -((weekday(d.date) + 6) % 7));
    byWeek.set(monday, { date: d.date, waist: d.waistCm });
  }
  return [...byWeek.values()];
}

export interface StepPoint {
  date: string;
  steps: number;
  target: number;
  hit: boolean;
}

export function stepSeries(days: DayLog[], dates: string[], startDate: string): StepPoint[] {
  const byDate = new Map(days.map((d) => [d.date, d]));
  return dates.map((date) => {
    const steps = byDate.get(date)?.steps ?? 0;
    const target = getPlanForDate(startDate, date)?.stepTarget ?? 0;
    return { date, steps, target, hit: target > 0 && steps >= target };
  });
}

export interface CalendarCell {
  date: string;
  day: number;
  done: number;
  total: number;
  perfect: boolean;
  future: boolean;
}

/** Kalender 30 hari program, diwarnai sesuai jumlah misi selesai. */
export function calendar30(profile: Profile, days: DayLog[], today: string): CalendarCell[] {
  const byDate = new Map(days.map((d) => [d.date, d]));
  return Array.from({ length: 30 }, (_, i) => {
    const date = addDays(profile.startDate, i);
    const plan = getPlanForDate(profile.startDate, date)!;
    const s = summarizeDay(plan, byDate.get(date) ?? emptyDayLog(date), profile);
    return { date, day: i + 1, done: s.doneCount, total: s.total, perfect: s.perfect, future: date > today };
  });
}

export interface LiftEntry {
  date: string;
  topKg: number;
  topReps: number;
  sets: number;
  volume: number;
}

/** Riwayat beban per gerakan (yang benar-benar dilakukan), terurut tanggal. */
export function liftHistory(sets: SetLog[]): Map<string, LiftEntry[]> {
  const grouped = new Map<string, Map<string, SetLog[]>>();
  for (const s of sets) {
    if (!s.done) continue;
    const ex = grouped.get(s.exercise) ?? new Map<string, SetLog[]>();
    ex.set(s.date, [...(ex.get(s.date) ?? []), s]);
    grouped.set(s.exercise, ex);
  }
  const out = new Map<string, LiftEntry[]>();
  for (const [ex, byDate] of grouped) {
    const entries = [...byDate.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, list]) => {
        let topKg = 0;
        let topReps = 0;
        let volume = 0;
        for (const s of list) {
          const kg = s.weightKg ?? 0;
          const reps = s.reps ?? 0;
          volume += kg * reps;
          if (kg > topKg || (kg === topKg && reps > topReps)) {
            topKg = kg;
            topReps = reps;
          }
        }
        return { date, topKg, topReps, sets: list.length, volume };
      });
    out.set(ex, entries);
  }
  return out;
}

export const RAPID_LOSS_KG_PER_WEEK = 1.5;

/**
 * Peringatan turun terlalu cepat: rata-rata 7 hari turun > 1,5 kg dibanding 7 hari sebelumnya,
 * hanya setelah minggu pertama program. Mengembalikan besar penurunan, atau undefined.
 */
export function rapidLoss(days: DayLog[], startDate: string, today: string): number | undefined {
  if (diffDays(startDate, today) < 7) return undefined;
  const byDate = new Map(days.map((d) => [d.date, d]));
  const now = weightAvg7(byDate, today);
  const prev = weightAvg7(byDate, addDays(today, -7));
  if (now == null || prev == null) return undefined;
  const drop = prev - now;
  return drop > RAPID_LOSS_KG_PER_WEEK ? drop : undefined;
}

export const RAPID_LOSS_MESSAGE =
  'Berat turun lebih dari 1,5 kg dalam seminggu. Coba tambah porsi makan (terutama protein dan karbo kompleks), dan pertimbangkan konsultasi ke dokter.';
