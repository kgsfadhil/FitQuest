import type { DayLog, Profile } from './types';
import type { DayPlan } from './plan';
import { weekday } from './dates';

export type MissionId =
  | 'main'
  | 'steps'
  | 'protein'
  | 'kcal'
  | 'water'
  | 'sleep'
  | 'noSugar'
  | 'weigh'
  | 'waist';

export type MissionKind = 'check' | 'number' | 'water';

export interface Mission {
  id: MissionId;
  title: string;
  hint: string;
  kind: MissionKind;
  baseXp: number;
  done: boolean;
  /** XP yang benar-benar didapat (termasuk bonus misi, misal langkah ≥ 12.000). */
  earnedXp: number;
  /** Nilai tercatat untuk ditampilkan, kalau ada. */
  valueLabel?: string;
  /** Pesan lembut (misalnya kalori terlalu rendah). */
  warning?: string;
}

export const WATER_GLASS_ML = 250;
export const STEP_BONUS_THRESHOLD = 12_000;
export const STEP_BONUS_XP = 10;
export const PERFECT_DAY_XP = 20;
export const KCAL_TOO_LOW = 1500;
export const KCAL_LOW_MESSAGE = 'Kalori terlalu rendah bisa bikin otot ikut turun. Coba tambah protein.';

export const isWeighDay = (date: string) => [1, 3, 5].includes(weekday(date)); // Sen, Rab, Jum
export const isWaistDay = (date: string) => weekday(date) === 0; // Minggu

const fmt = (n: number) => new Intl.NumberFormat('id-ID').format(n);

export function getMissions(plan: DayPlan, log: DayLog, profile: Profile): Mission[] {
  const list: Mission[] = [];
  const add = (m: Omit<Mission, 'earnedXp'> & { earnedXp?: number }) =>
    list.push({ ...m, earnedXp: m.earnedXp ?? (m.done ? m.baseXp : 0) });

  if (plan.isRest) {
    add({
      id: 'main',
      title: 'Misi utama: jalan santai 20 menit + peregangan 10 menit',
      hint: 'Hari rest juga misi. Centang kalau sudah.',
      kind: 'check',
      baseXp: 30,
      done: log.mainMissionDone,
    });
  } else {
    add({
      id: 'main',
      title: `Misi utama: ${plan.title}`,
      hint: 'Ketuk untuk buka Mode Latihan',
      kind: 'check',
      baseXp: 50,
      done: log.mainMissionDone,
    });
  }

  const stepsDone = (log.steps ?? 0) >= plan.stepTarget;
  const stepBonus = (log.steps ?? 0) >= STEP_BONUS_THRESHOLD ? STEP_BONUS_XP : 0;
  add({
    id: 'steps',
    title: `Capai ${fmt(plan.stepTarget)} langkah`,
    hint: `Bonus +${STEP_BONUS_XP} XP kalau ≥ ${fmt(STEP_BONUS_THRESHOLD)}`,
    kind: 'number',
    baseXp: 20,
    done: stepsDone,
    earnedXp: stepsDone ? 20 + stepBonus : 0,
    valueLabel: log.steps != null ? `${fmt(log.steps)} langkah` : undefined,
  });

  add({
    id: 'protein',
    title: `Protein ${profile.proteinG} g`,
    hint: 'Catat total protein hari ini',
    kind: 'number',
    baseXp: 15,
    done: (log.proteinG ?? 0) >= profile.proteinG,
    valueLabel: log.proteinG != null ? `${fmt(log.proteinG)} g` : undefined,
  });

  const kcalIn = log.kcal != null && log.kcal >= profile.kcalMin && log.kcal <= profile.kcalMax;
  add({
    id: 'kcal',
    title: `Kalori ${fmt(profile.kcalMin)}–${fmt(profile.kcalMax)} kkal`,
    hint: 'Harus di dalam rentang',
    kind: 'number',
    baseXp: 15,
    done: kcalIn,
    valueLabel: log.kcal != null ? `${fmt(log.kcal)} kkal` : undefined,
    warning: log.kcal != null && log.kcal < KCAL_TOO_LOW ? KCAL_LOW_MESSAGE : undefined,
  });

  const glasses = Math.round(profile.waterMl / WATER_GLASS_ML);
  add({
    id: 'water',
    title: `Minum ${fmt(profile.waterMl / 1000)} liter`,
    hint: `Ketuk gelas, ${WATER_GLASS_ML} ml per gelas`,
    kind: 'water',
    baseXp: 10,
    done: log.waterMl >= glasses * WATER_GLASS_ML,
    valueLabel: `${fmt(log.waterMl)} ml`,
  });

  add({
    id: 'sleep',
    title: `Tidur ≥ ${profile.sleepMinH} jam`,
    hint: 'Untuk tidur semalam',
    kind: 'number',
    baseXp: 10,
    done: (log.sleepH ?? 0) >= profile.sleepMinH,
    valueLabel: log.sleepH != null ? `${fmt(log.sleepH)} jam` : undefined,
  });

  add({
    id: 'noSugar',
    title: 'Tanpa minuman manis',
    hint: 'Centang kalau hari ini bebas minuman manis',
    kind: 'check',
    baseXp: 10,
    done: log.noSugaryDrink,
  });

  if (isWeighDay(plan.date)) {
    add({
      id: 'weigh',
      title: plan.special === 'Timbang akhir dan foto' ? 'Timbang akhir (dan foto!)' : 'Timbang pagi',
      hint: 'Setelah bangun, sebelum makan',
      kind: 'number',
      baseXp: 5,
      done: log.weightKg != null,
      valueLabel: log.weightKg != null ? `${fmt(log.weightKg)} kg` : undefined,
    });
  }

  if (isWaistDay(plan.date)) {
    add({
      id: 'waist',
      title: 'Ukur lingkar pinggang',
      hint: 'Sejajar pusar, perut rileks',
      kind: 'number',
      baseXp: 5,
      done: log.waistCm != null,
      valueLabel: log.waistCm != null ? `${fmt(log.waistCm)} cm` : undefined,
    });
  }

  return list;
}

export interface DaySummary {
  missions: Mission[];
  doneCount: number;
  total: number;
  perfect: boolean;
  xp: number;
  maxXp: number;
}

export function summarizeDay(plan: DayPlan, log: DayLog, profile: Profile): DaySummary {
  const missions = getMissions(plan, log, profile);
  const doneCount = missions.filter((m) => m.done).length;
  const perfect = doneCount === missions.length;
  const xp = missions.reduce((s, m) => s + m.earnedXp, 0) + (perfect ? PERFECT_DAY_XP : 0);
  const maxXp = missions.reduce((s, m) => s + m.baseXp, 0) + PERFECT_DAY_XP;
  return { missions, doneCount, total: missions.length, perfect, xp, maxXp };
}
