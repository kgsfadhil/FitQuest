// Mesin gamifikasi: semua dihitung ulang dari data mentah (fungsi murni), tidak disimpan.
import { LIFT_SESSIONS, PROGRAM_DAYS, WEEKS } from '../data/program';
import { addDays, diffDays } from './dates';
import { summarizeDay } from './missions';
import { getPlanForDate, type DayPlan } from './plan';
import { emptyDayLog, type DayLog, type Profile, type SetLog } from './types';

// ---------- Level ----------

/** XP kumulatif untuk mencapai level L: 25 × L × (L − 1). */
export const xpForLevel = (level: number): number => 25 * level * (level - 1);

export function levelFromXp(xp: number): number {
  let l = 1;
  while (xpForLevel(l + 1) <= xp) l++;
  return l;
}

// ---------- Tahap karakter ----------

export interface StageDef {
  stage: number;
  name: string;
  level: number;
  sessions: number;
}

export const STAGES: StageDef[] = [
  { stage: 1, name: 'Rookie', level: 1, sessions: 0 },
  { stage: 2, name: 'Starter', level: 4, sessions: 6 },
  { stage: 3, name: 'Athlete', level: 7, sessions: 12 },
  { stage: 4, name: 'Fit', level: 11, sessions: 18 },
  { stage: 5, name: 'Beast', level: 15, sessions: 40 },
];

export function stageFor(level: number, sessions: number, finalTargetReached: boolean): number {
  let s = 1;
  for (const d of STAGES.slice(1)) {
    const sessOk = d.stage === 5 ? sessions >= d.sessions || finalTargetReached : sessions >= d.sessions;
    if (level >= d.level && sessOk) s = d.stage;
    else break;
  }
  return s;
}

// ---------- Badge ----------

export type BadgeId =
  | 'first'
  | 'boss1'
  | 'boss2'
  | 'boss3'
  | 'boss4'
  | 'k10'
  | 'protein7'
  | 'sleep7'
  | 'minus1'
  | 'minus3'
  | 'minus5'
  | 'target'
  | 'streak30'
  | 'heavier';

export interface BadgeDef {
  id: BadgeId;
  name: string;
  desc: string;
  icon: string;
}

export const BADGES: BadgeDef[] = [
  { id: 'first', name: 'Langkah Pertama', desc: 'Sesi latihan pertama selesai', icon: '👟' },
  { id: 'boss1', name: 'Boss Minggu 1', desc: 'Kalahkan boss Minggu 1', icon: '👹' },
  { id: 'boss2', name: 'Boss Minggu 2', desc: 'Kalahkan boss Minggu 2', icon: '🐉' },
  { id: 'boss3', name: 'Boss Minggu 3', desc: 'Kalahkan boss Minggu 3', icon: '🦍' },
  { id: 'boss4', name: 'Boss Minggu 4', desc: 'Kalahkan boss Minggu 4', icon: '👑' },
  { id: 'k10', name: '10K Club', desc: '10.000 langkah dalam satu hari', icon: '🚶' },
  { id: 'protein7', name: 'Protein Pro', desc: 'Target protein tercapai 7 hari berturut-turut', icon: '🍗' },
  { id: 'sleep7', name: 'Tidur Juara', desc: 'Tidur cukup 7 hari berturut-turut', icon: '😴' },
  { id: 'minus1', name: 'Minus 1', desc: 'Rata-rata berat 7 hari turun 1 kg dari berat awal', icon: '⚖️' },
  { id: 'minus3', name: 'Minus 3', desc: 'Rata-rata berat 7 hari turun 3 kg dari berat awal', icon: '📉' },
  { id: 'minus5', name: 'Minus 5', desc: 'Rata-rata berat 7 hari turun 5 kg dari berat awal', icon: '🏅' },
  { id: 'target', name: 'Target Bulan Ini', desc: 'Rata-rata berat 7 hari mencapai target bulan ini', icon: '🎯' },
  { id: 'streak30', name: 'Konsisten 30', desc: 'Streak 30 hari', icon: '🔥' },
  { id: 'heavier', name: 'Angkat Lebih Berat', desc: 'Beban satu gerakan naik dibanding minggu pertama', icon: '🏋️' },
];

export type CosmeticId = 'headband' | 'shoes' | 'tank' | 'belt';
export interface CosmeticDef {
  id: CosmeticId;
  name: string;
  badge: BadgeId;
  icon: string;
}
export const COSMETICS: CosmeticDef[] = [
  { id: 'headband', name: 'Ikat kepala', badge: 'boss1', icon: '🎽' },
  { id: 'shoes', name: 'Sepatu lari', badge: 'k10', icon: '👟' },
  { id: 'tank', name: 'Kaos tanpa lengan', badge: 'boss3', icon: '🦾' },
  { id: 'belt', name: 'Sabuk juara', badge: 'streak30', icon: '🥇' },
];

// ---------- Konstanta ----------

export const STREAK_BONUS: Record<number, number> = { 7: 50, 14: 100, 21: 150, 30: 300 };
export const BOSS_XP = 100;
export const FREEZE_BLOCK_DAYS = 7;

const isLiftPlan = (p: DayPlan) => p.parts.some((x) => LIFT_SESSIONS.includes(x.code));
const isCardioPlan = (p: DayPlan) => p.parts.some((x) => x.code === 'CARDIO' || x.code === 'HIIT');

/** Rata-rata berat 7 hari yang berakhir di `date` (butuh ≥ 2 timbangan). */
export function weightAvg7(byDate: Map<string, DayLog>, date: string): number | undefined {
  const w: number[] = [];
  for (let i = 0; i < 7; i++) {
    const v = byDate.get(addDays(date, -i))?.weightKg;
    if (v != null) w.push(v);
  }
  return w.length >= 2 ? w.reduce((a, b) => a + b, 0) / w.length : undefined;
}

// ---------- State ----------

export interface BossState {
  week: number;
  total: number;
  done: number;
  defeated: boolean;
  defeatedOn?: string;
}

export interface GameState {
  totalXp: number;
  level: number;
  levelStartXp: number;
  nextLevelXp: number;
  streak: number;
  bestStreak: number;
  freezeAvailable: number;
  freezesUsed: string[];
  sessions: number;
  stage: number;
  bosses: BossState[];
  stats: { str: number; end: number; disc: number };
  badges: Partial<Record<BadgeId, string>>; // id → tanggal didapat
  tired: boolean;
  dayXp: Record<string, number>;
  bonusXp: { date: string; xp: number; reason: string }[];
  finalTargetReached: boolean;
}

export function computeGame(profile: Profile, days: DayLog[], sets: SetLog[], today: string): GameState {
  const byDate = new Map(days.map((d) => [d.date, d]));
  const n = diffDays(profile.startDate, today) + 1;

  let totalXp = 0;
  let streak = 0;
  let bestStreak = 0;
  let freezeBlockUsed = -1;
  const freezesUsed: string[] = [];
  const streakAwarded = new Set<number>();
  const bonusXp: GameState['bonusXp'] = [];
  const dayXp: Record<string, number> = {};
  const badges: GameState['badges'] = {};
  const earn = (id: BadgeId, date: string) => {
    if (!badges[id]) badges[id] = date;
  };

  let sessions = 0;
  let liftDays = 0;
  let cardioDays = 0;
  let stepDays = 0;
  let habitPoints = 0;
  let proteinRun = 0;
  let sleepRun = 0;
  let finalTargetReached = false;

  for (let i = 1; i <= n; i++) {
    const date = addDays(profile.startDate, i - 1);
    const plan = getPlanForDate(profile.startDate, date)!;
    const log = byDate.get(date) ?? emptyDayLog(date);
    const sum = summarizeDay(plan, log, profile);
    dayXp[date] = sum.xp;
    totalXp += sum.xp;
    const done = (id: string) => sum.missions.find((m) => m.id === id)?.done ?? false;

    // Streak + Streak Freeze (1 per blok 7 hari sejak tanggal mulai, tidak menumpuk)
    const block = Math.floor((i - 1) / FREEZE_BLOCK_DAYS);
    if (log.mainMissionDone) {
      streak++;
      bestStreak = Math.max(bestStreak, streak);
      const bonus = STREAK_BONUS[streak];
      if (bonus && !streakAwarded.has(streak)) {
        streakAwarded.add(streak);
        totalXp += bonus;
        bonusXp.push({ date, xp: bonus, reason: `Streak ${streak} hari` });
      }
      if (streak >= 30) earn('streak30', date);
    } else if (date < today && streak > 0) {
      if (freezeBlockUsed !== block) {
        freezeBlockUsed = block;
        freezesUsed.push(date);
      } else {
        streak = 0;
      }
    }

    // Sesi & stat
    if (log.mainMissionDone && !plan.isRest) {
      sessions++;
      earn('first', date);
      const extras = log.extraParts ?? [];
      if (isLiftPlan(plan) || extras.some((c) => LIFT_SESSIONS.includes(c))) liftDays++;
      if (isCardioPlan(plan) || extras.some((c) => c === 'CARDIO' || c === 'HIIT')) cardioDays++;
    }
    if (done('steps')) stepDays++;
    habitPoints += ['protein', 'kcal', 'water', 'sleep', 'noSugar'].filter(done).length;

    // Badge harian
    if ((log.steps ?? 0) >= 10_000) earn('k10', date);
    proteinRun = done('protein') ? proteinRun + 1 : 0;
    if (proteinRun >= 7) earn('protein7', date);
    sleepRun = done('sleep') ? sleepRun + 1 : 0;
    if (sleepRun >= 7) earn('sleep7', date);
    const avg = weightAvg7(byDate, date);
    if (avg != null) {
      const drop = profile.startWeightKg - avg;
      if (drop >= 1) earn('minus1', date);
      if (drop >= 3) earn('minus3', date);
      if (drop >= 5) earn('minus5', date);
      if (avg <= profile.monthTargetKg) earn('target', date);
      if (avg <= profile.finalTargetKg) finalTargetReached = true;
    }
  }

  // Streak saat ini: kalau kemarin terlewat tanpa freeze, sudah 0 di atas.
  const currentBlock = Math.floor((Math.max(n, 1) - 1) / FREEZE_BLOCK_DAYS);
  const freezeAvailable = n >= 1 && freezeBlockUsed !== currentBlock ? 1 : 0;

  // Boss mingguan (program 30 hari pertama)
  const bosses: BossState[] = WEEKS.map(({ week, from, to }) => {
    const req: string[] = [];
    for (let d = from; d <= Math.min(to, PROGRAM_DAYS); d++) {
      const date = addDays(profile.startDate, d - 1);
      const plan = getPlanForDate(profile.startDate, date)!;
      if (isLiftPlan(plan) || isCardioPlan(plan)) req.push(date);
    }
    const doneDates = req.filter((d) => d <= today && byDate.get(d)?.mainMissionDone);
    const defeated = req.length > 0 && doneDates.length === req.length;
    const defeatedOn = defeated ? req[req.length - 1] : undefined;
    if (defeated) {
      totalXp += BOSS_XP;
      bonusXp.push({ date: defeatedOn!, xp: BOSS_XP, reason: `Boss Minggu ${week}` });
      earn(`boss${week}` as BadgeId, defeatedOn!);
    }
    return { week, total: req.length, done: doneDates.length, defeated, defeatedOn };
  });

  // Kenaikan beban: bandingkan beban maksimum per sesi untuk tiap gerakan
  const maxBy = new Map<string, Map<string, number>>(); // exercise → date → max kg
  for (const s of sets) {
    if (!s.done || s.weightKg == null || s.date > today) continue;
    const m = maxBy.get(s.exercise) ?? new Map<string, number>();
    m.set(s.date, Math.max(m.get(s.date) ?? 0, s.weightKg));
    maxBy.set(s.exercise, m);
  }
  const week1End = addDays(profile.startDate, WEEKS[0].to - 1);
  let increases = 0;
  for (const m of maxBy.values()) {
    const entries = [...m.entries()].sort(([a], [b]) => a.localeCompare(b));
    for (let i = 1; i < entries.length; i++) if (entries[i][1] > entries[i - 1][1]) increases++;
    const w1 = entries.filter(([d]) => d <= week1End).map(([, v]) => v);
    if (w1.length) {
      const base = Math.max(...w1);
      const better = entries.find(([d, v]) => d > week1End && v > base);
      if (better) earn('heavier', better[0]);
    }
  }

  const cap = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
  const stats = {
    str: cap(liftDays * 6 + increases * 2),
    end: cap(cardioDays * 6 + stepDays * 1.5),
    disc: cap(habitPoints * 0.6 + bestStreak),
  };

  const level = levelFromXp(totalXp);
  const stage = stageFor(level, sessions, finalTargetReached);

  // Lesu: kemarin misi utama terlewat dan hari ini belum ada misi yang selesai
  const yesterday = addDays(today, -1);
  const tired = yesterday >= profile.startDate && !byDate.get(yesterday)?.mainMissionDone && (dayXp[today] ?? 0) === 0;

  return {
    totalXp,
    level,
    levelStartXp: xpForLevel(level),
    nextLevelXp: xpForLevel(level + 1),
    streak,
    bestStreak,
    freezeAvailable,
    freezesUsed,
    sessions,
    stage,
    bosses,
    stats,
    badges,
    tired,
    dayXp,
    bonusXp,
    finalTargetReached,
  };
}
