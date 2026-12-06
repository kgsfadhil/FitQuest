import { EXERCISES, PROGRAM_DAYS, SCHEDULE, type ScheduleDay, type SessionPart } from '../data/program';
import { addDays, diffDays } from './dates';

export interface DayPlan extends ScheduleDay {
  /** Hari ke-N sejak tanggal mulai (1-based). */
  programDay: number;
  /** 1 = program 30 hari pertama, 2+ = siklus ulang pola Minggu 4. */
  cycle: number;
  isRest: boolean;
}

/** Rencana untuk tanggal tertentu, atau null kalau program belum mulai. */
export function getPlanForDate(startDate: string, date: string): DayPlan | null {
  const n = diffDays(startDate, date) + 1;
  if (n < 1) return null;
  let base: ScheduleDay;
  let cycle = 1;
  if (n <= PROGRAM_DAYS) {
    base = SCHEDULE[n - 1];
  } else {
    // Setelah hari 30: ulangi pola Minggu 4 (hari 23–30, 8 hari)
    const offset = (n - PROGRAM_DAYS - 1) % 8;
    cycle = 2 + Math.floor((n - PROGRAM_DAYS - 1) / 8);
    const src = SCHEDULE[22 + offset];
    base = { ...src, special: offset === 7 ? 'Timbang' : src.special };
  }
  return {
    ...base,
    date,
    programDay: n,
    cycle,
    isRest: base.parts.some((p) => p.code === 'REST'),
  };
}

export const programDateForDay = (startDate: string, day: number): string => addDays(startDate, day - 1);

export function describePart(p: SessionPart): string {
  switch (p.code) {
    case 'CARDIO':
      return `${p.label ?? 'Cardio'} ${p.minutes ?? 30} menit`;
    case 'HIIT':
      return 'HIIT 8 × (30 dtk cepat + 90 dtk pelan)';
    case 'BEBAS':
      return 'Olahraga bebas 30–60 menit';
    case 'REST':
      return 'Jalan santai 20 menit + peregangan 10 menit';
    default:
      return `Sesi ${p.code} · ${EXERCISES[p.code].length} gerakan`;
  }
}
