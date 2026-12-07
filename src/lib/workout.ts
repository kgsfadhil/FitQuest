import { EXERCISES, LIFT_SESSIONS, type Exercise, type SessionCode, type SessionPart } from '../data/program';
import type { Profile, SetLog } from './types';
import { BODYWEIGHT_PROGRAM, HOME_ALTERNATIVES, HOME_DEFAULTS } from '../data/home';
import { ALTERNATIVES, type Alternative } from '../data/alternatives';
import type { DayPlan } from './plan';

export type RepUnit = 'reps' | 'dtk' | 'm';

export interface RepTarget {
  low: number;
  high: number;
  unit: RepUnit;
}

/** "10–12" → {10,12,reps}; "30–45 dtk" → {30,45,dtk}; "30 m" → {30,30,m}; "10 per sisi" → {10,10,reps} */
export function parseTarget(reps: string): RepTarget {
  const m = reps.match(/(\d+)(?:\s*[–-]\s*(\d+))?/);
  const low = m ? Number(m[1]) : 0;
  const high = m?.[2] ? Number(m[2]) : low;
  const unit: RepUnit = /dtk/.test(reps) ? 'dtk' : /\d\s*m\b/.test(reps) ? 'm' : 'reps';
  return { low, high, unit };
}

export const isLiftPart = (p: SessionPart) => LIFT_SESSIONS.includes(p.code);

/** Nama gerakan asli (slot) dari sebuah set. */
export const slotOf = (s: SetLog) => s.slot ?? s.exercise;

/** Set untuk satu slot gerakan, apa pun alternatif yang dipakai. */
export const setsFor = (sets: SetLog[], session: SessionCode, slot: string) =>
  sets.filter((s) => s.session === session && slotOf(s) === slot);

export type Swaps = Record<string, string>;

export const gymAlternatives = (ex: Exercise): Alternative[] => ALTERNATIVES[ex.name] ?? [];
export const homeAlternatives = (ex: Exercise): Alternative[] => HOME_ALTERNATIVES[ex.name] ?? [];

/** Semua pengganti (gym + rumah) tanpa duplikat nama. */
export const alternativesFor = (ex: Exercise): Alternative[] => {
  const seen = new Set<string>();
  return [...homeAlternatives(ex), ...gymAlternatives(ex)].filter((a) => !seen.has(a.name) && seen.add(a.name));
};

export type TrainAt = 'gym' | 'home';

/**
 * Pilihan gerakan yang berlaku sesuai tempat latihan.
 * Mode Rumah: default versi rumah, bisa diganti per gerakan (disimpan terpisah dari pilihan gym).
 * Nilai = nama slot sendiri berarti pakai gerakan asli program.
 */
export function swapsFor(p: Pick<Profile, 'trainAt' | 'exerciseSwaps' | 'homeSwaps'>): Swaps {
  if (p.trainAt === 'home') return { ...HOME_DEFAULTS, ...(p.homeSwaps ?? {}) };
  return p.exerciseSwaps ?? {};
}

export interface ResolvedExercise extends Exercise {
  /** Nama gerakan asli di program. */
  slot: string;
  swapped: boolean;
  /** Berat badan sendiri: progresi lewat repetisi/variasi, bukan beban. */
  bodyweight: boolean;
}

/** Gerakan yang dipakai untuk slot ini, sesuai pilihan alternatif pengguna. */
export function resolveExercise(ex: Exercise, swaps: Swaps = {}): ResolvedExercise {
  const alt = alternativesFor(ex).find((a) => a.name === swaps[ex.name]);
  if (!alt) return { ...ex, slot: ex.name, swapped: false, bodyweight: BODYWEIGHT_PROGRAM.has(ex.name) };
  return { ...ex, name: alt.name, reps: alt.reps ?? ex.reps, tips: alt.tips ?? ex.tips, slot: ex.name, swapped: true, bodyweight: !!alt.bw };
}

export function exerciseComplete(ex: Exercise, session: SessionCode, sets: SetLog[]): boolean {
  if (!ex.sets) return false;
  const done = new Set(setsFor(sets, session, ex.name).filter((s) => s.done).map((s) => s.setIndex));
  for (let i = 0; i < ex.sets; i++) if (!done.has(i)) return false;
  return true;
}

export function partComplete(p: SessionPart, sets: SetLog[], partsDone: string[]): boolean {
  if (isLiftPart(p)) return EXERCISES[p.code].every((ex) => exerciseComplete(ex, p.code, sets));
  return partsDone.includes(p.code);
}

/** Sesi yang bisa ditambahkan di luar jadwal. */
export const EXTRA_CHOICES: SessionCode[] = ['FBA', 'FBB', 'FBC', 'UPPER', 'LOWER', 'CORE', 'CARDIO', 'HIIT', 'BEBAS'];

export const extraPart = (code: SessionCode): SessionPart =>
  code === 'CARDIO' || code === 'BEBAS' ? { code, minutes: 30 } : { code };

/**
 * Misi utama latihan selesai kalau semua bagian jadwal selesai, ATAU (di luar hari rest)
 * ada satu sesi beban tambahan yang lengkap — dihitung sebagai sesi pengganti.
 */
export function sessionComplete(plan: DayPlan, sets: SetLog[], partsDone: string[], extras: SessionCode[] = []): boolean {
  if (plan.isRest) return false;
  if (plan.parts.every((p) => partComplete(p, sets, partsDone))) return true;
  return extras.some((c) => LIFT_SESSIONS.includes(c) && partComplete(extraPart(c), sets, partsDone));
}

/** Saran progresi: semua set mencapai batas atas repetisi. Hanya untuk gerakan berbasis repetisi. */
export function shouldIncreaseWeight(ex: Exercise, session: SessionCode, sets: SetLog[], swaps: Swaps = {}): boolean {
  if (!ex.sets) return false;
  const t = parseTarget(resolveExercise(ex, swaps).reps);
  if (t.unit !== 'reps') return false;
  const mine = setsFor(sets, session, ex.name).filter((s) => s.done);
  if (mine.length < ex.sets) return false;
  return mine.every((s) => (s.reps ?? 0) >= t.high);
}

export const PROGRESSION_TEXT = 'Naikkan beban 1–2,5 kg minggu depan';
export const PROGRESSION_TEXT_BW = 'Tambah 2–3 repetisi atau pakai variasi yang lebih berat minggu depan';
export const progressionText = (r: { bodyweight: boolean }) => (r.bodyweight ? PROGRESSION_TEXT_BW : PROGRESSION_TEXT);

export interface SessionSummary {
  setsDone: number;
  setsTotal: number;
  volumeKg: number;
  suggestions: { name: string; bodyweight: boolean }[];
}

export function summarizeSession(plan: DayPlan, sets: SetLog[], swaps: Swaps = {}): SessionSummary {
  let setsDone = 0;
  let setsTotal = 0;
  let volumeKg = 0;
  const suggestions: SessionSummary['suggestions'] = [];
  for (const p of plan.parts) {
    if (!isLiftPart(p)) continue;
    for (const ex of EXERCISES[p.code]) {
      setsTotal += ex.sets ?? 0;
      const r = resolveExercise(ex, swaps);
      const unit = parseTarget(r.reps).unit;
      for (const s of setsFor(sets, p.code, ex.name)) {
        if (!s.done || s.setIndex >= (ex.sets ?? 0)) continue;
        setsDone++;
        if (unit === 'reps' && s.weightKg && s.reps) volumeKg += s.weightKg * s.reps;
      }
      if (shouldIncreaseWeight(ex, p.code, sets, swaps)) suggestions.push({ name: r.name, bodyweight: r.bodyweight });
    }
  }
  return { setsDone, setsTotal, volumeKg: Math.round(volumeKg * 10) / 10, suggestions };
}

// ---------- HIIT ----------

export type HiitKind = 'warm' | 'fast' | 'slow' | 'cool' | 'done';
export interface HiitPhase {
  kind: HiitKind;
  label: string;
  sec: number;
  round?: number;
}

export const HIIT_ROUNDS = 8;
export const HIIT_PHASES: HiitPhase[] = [
  { kind: 'warm', label: 'Pemanasan', sec: 300 },
  ...Array.from({ length: HIIT_ROUNDS }, (_, i) => [
    { kind: 'fast' as const, label: 'CEPAT!', sec: 30, round: i + 1 },
    { kind: 'slow' as const, label: 'Pelan', sec: 90, round: i + 1 },
  ]).flat(),
  { kind: 'cool', label: 'Pendinginan', sec: 300 },
];
export const HIIT_TOTAL_SEC = HIIT_PHASES.reduce((s, p) => s + p.sec, 0);

export interface HiitState {
  index: number; // HIIT_PHASES.length = selesai
  phase: HiitPhase;
  remainingSec: number;
  phaseStartSec: number;
}

export function hiitState(elapsedSec: number): HiitState {
  let t = 0;
  for (let i = 0; i < HIIT_PHASES.length; i++) {
    const p = HIIT_PHASES[i];
    if (elapsedSec < t + p.sec) return { index: i, phase: p, remainingSec: t + p.sec - elapsedSec, phaseStartSec: t };
    t += p.sec;
  }
  return { index: HIIT_PHASES.length, phase: { kind: 'done', label: 'Selesai!', sec: 0 }, remainingSec: 0, phaseStartSec: t };
}

/** Detik awal fase berikutnya (untuk tombol Lewati fase). */
export function nextPhaseStart(elapsedSec: number): number {
  const s = hiitState(elapsedSec);
  return Math.min(HIIT_TOTAL_SEC, s.phaseStartSec + s.phase.sec);
}

export const fmtClock = (sec: number): string => {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
