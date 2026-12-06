// Seed data program FitQuest 30 Hari (sumber: SPEC.md)
import type { Profile } from '../lib/types';

export const DEFAULT_PROFILE: Profile = {
  characterName: '',
  startBodyType: 'kurus',
  skinColor: '#e0ac69',
  outfitColor: '#22d3ee',
  equippedCosmetics: [],
  heightCm: 174,
  startWeightKg: 83,
  monthTargetKg: 79,
  finalTargetKg: 74,
  startDate: '2026-12-06',
  kcalMin: 1900,
  kcalMax: 2200,
  proteinG: 140,
  waterMl: 2500,
  sleepMinH: 7,
};

export type SessionCode =
  | 'FBA'
  | 'FBB'
  | 'FBC'
  | 'UPPER'
  | 'LOWER'
  | 'CORE'
  | 'CARDIO'
  | 'HIIT'
  | 'BEBAS'
  | 'REST';

export interface Exercise {
  name: string;
  sets: number | null; // null = tidak berbasis set (cardio, bebas, rest)
  reps: string; // teks target, misal "10–12" atau "30–45 dtk"
  restSec: number | null;
  tips?: string;
}

export const LIFT_SESSIONS: SessionCode[] = ['FBA', 'FBB', 'FBC', 'UPPER', 'LOWER', 'CORE'];

export const EXERCISES: Record<SessionCode, Exercise[]> = {
  FBA: [
    { name: 'Goblet Squat / Leg Press', sets: 3, reps: '10–12', restSec: 90, tips: 'Turun sampai paha sejajar lantai, punggung tegak' },
    { name: 'Lat Pulldown', sets: 3, reps: '10–12', restSec: 90, tips: 'Tarik ke dada atas, bahu turun, jangan ayun badan' },
    { name: 'Dumbbell Bench Press', sets: 3, reps: '10–12', restSec: 90, tips: 'Siku sekitar 45° dari badan, turunkan pelan' },
    { name: 'Romanian Deadlift (dumbbell)', sets: 3, reps: '10', restSec: 90, tips: 'Dorong pinggul ke belakang, punggung lurus' },
    { name: 'Seated Cable Row', sets: 3, reps: '10–12', restSec: 75, tips: 'Dada tegak, tarik siku ke belakang' },
    { name: 'Plank', sets: 3, reps: '30–45 dtk', restSec: 45, tips: 'Badan lurus, perut dan bokong dikencangkan' },
  ],
  FBB: [
    { name: 'Leg Press', sets: 3, reps: '12', restSec: 90, tips: 'Jangan kunci lutut di atas' },
    { name: 'Incline Dumbbell Press', sets: 3, reps: '10–12', restSec: 90, tips: 'Sandaran bangku sekitar 30°' },
    { name: 'One-arm Dumbbell Row', sets: 3, reps: '10–12 per sisi', restSec: 75, tips: 'Tarik dumbbell ke arah pinggul' },
    { name: 'Walking Lunges', sets: 3, reps: '10 per kaki', restSec: 90, tips: 'Lutut belakang hampir menyentuh lantai' },
    { name: 'Dumbbell Shoulder Press (duduk)', sets: 3, reps: '10–12', restSec: 75, tips: 'Jangan melengkungkan punggung bawah' },
    { name: 'Dead Bug', sets: 3, reps: '10 per sisi', restSec: 45, tips: 'Punggung bawah menempel di lantai' },
  ],
  UPPER: [
    { name: 'Bench Press (barbell / dumbbell)', sets: 3, reps: '8–10', restSec: 120, tips: 'Gerakan utama, naikkan beban tiap minggu' },
    { name: 'Lat Pulldown', sets: 3, reps: '10–12', restSec: 90 },
    { name: 'Seated Dumbbell Shoulder Press', sets: 3, reps: '10–12', restSec: 90 },
    { name: 'Seated Cable Row', sets: 3, reps: '10–12', restSec: 90 },
    { name: 'Lateral Raise', sets: 3, reps: '12–15', restSec: 60, tips: 'Beban ringan, angkat sampai setinggi bahu' },
    { name: 'Triceps Pushdown', sets: 2, reps: '12–15', restSec: 60, tips: 'Siku menempel di samping badan' },
    { name: 'Dumbbell Biceps Curl', sets: 2, reps: '12–15', restSec: 60, tips: 'Jangan ayun badan' },
  ],
  LOWER: [
    { name: 'Squat (barbell / goblet)', sets: 3, reps: '8–10', restSec: 120, tips: 'Gerakan utama, naikkan beban tiap minggu' },
    { name: 'Romanian Deadlift', sets: 3, reps: '8–10', restSec: 120, tips: 'Gerakan dari pinggul' },
    { name: 'Leg Press', sets: 3, reps: '12', restSec: 90 },
    { name: 'Leg Curl (mesin)', sets: 3, reps: '12', restSec: 60, tips: 'Turunkan pelan' },
    { name: 'Walking Lunges', sets: 2, reps: '10 per kaki', restSec: 90 },
    { name: 'Calf Raise', sets: 3, reps: '15', restSec: 45, tips: 'Tahan 1 detik di atas' },
  ],
  FBC: [
    { name: 'Leg Press', sets: 3, reps: '10–12', restSec: 90 },
    { name: 'Incline Dumbbell Press', sets: 3, reps: '10–12', restSec: 90 },
    { name: 'Assisted Pull-up / Lat Pulldown', sets: 3, reps: '8–12', restSec: 90, tips: 'Pakai mesin assisted kalau belum kuat' },
    { name: 'Hip Thrust', sets: 3, reps: '10–12', restSec: 90, tips: 'Dorong lewat tumit, tahan 1 detik di atas' },
    { name: 'Face Pull', sets: 3, reps: '15', restSec: 60, tips: 'Bagus untuk postur bahu' },
    { name: 'Farmer Carry', sets: 3, reps: '30 m', restSec: 60, tips: 'Dumbbell berat, jalan tegak' },
  ],
  CORE: [
    { name: 'Plank', sets: 3, reps: '45 dtk', restSec: 45 },
    { name: 'Dead Bug', sets: 3, reps: '10 per sisi', restSec: 45 },
    { name: 'Side Plank', sets: 2, reps: '30 dtk per sisi', restSec: 30 },
  ],
  CARDIO: [
    {
      name: 'Incline walk treadmill (alternatif: sepeda statis / elliptical)',
      sets: null,
      reps: 'Sesuai durasi di jadwal',
      restSec: null,
      tips: 'Incline 8–12, 4,5–5,5 km/jam, masih bisa ngobrol tapi napas agak berat',
    },
  ],
  HIIT: [
    {
      name: 'Sepeda statis / rowing machine',
      sets: null,
      reps: '8 × (30 dtk cepat + 90 dtk pelan)',
      restSec: null,
      tips: 'Pemanasan dan pendinginan masing-masing 5 menit',
    },
  ],
  BEBAS: [
    { name: 'Renang, futsal, badminton, hiking, atau sejenisnya', sets: null, reps: '30–60 menit', restSec: null, tips: 'Dicentang manual' },
  ],
  REST: [
    { name: 'Jalan santai 20 menit + peregangan 10 menit', sets: null, reps: '—', restSec: null, tips: 'Misi utama hari rest' },
  ],
};

export interface SessionPart {
  code: SessionCode;
  minutes?: number; // untuk cardio / incline walk / bebas
  label?: string; // label khusus, misal "incline walk"
}

export interface ScheduleDay {
  day: number;
  date: string;
  title: string;
  parts: SessionPart[];
  stepTarget: number;
  special?: string;
}

const S = (
  day: number,
  date: string,
  title: string,
  parts: SessionPart[],
  stepTarget: number,
  special?: string,
): ScheduleDay => ({ day, date, title, parts, stepTarget, special });

export const SCHEDULE: ScheduleDay[] = [
  S(1, '2026-12-06', 'FBA + incline walk 15 menit', [{ code: 'FBA' }, { code: 'CARDIO', minutes: 15, label: 'Incline walk' }], 7000),
  S(2, '2026-12-07', 'CARDIO 30 menit', [{ code: 'CARDIO', minutes: 30 }], 7000, 'Timbang'),
  S(3, '2026-12-08', 'FBB', [{ code: 'FBB' }], 7000),
  S(4, '2026-12-09', 'CARDIO 30 menit', [{ code: 'CARDIO', minutes: 30 }], 7000, 'Timbang'),
  S(5, '2026-12-10', 'FBA', [{ code: 'FBA' }], 7000),
  S(6, '2026-12-11', 'REST', [{ code: 'REST' }], 7000, 'Timbang'),
  S(7, '2026-12-12', 'BEBAS (renang, futsal, badminton)', [{ code: 'BEBAS' }], 7000),
  S(8, '2026-12-13', 'REST', [{ code: 'REST' }], 7000, 'Ukur pinggang'),
  S(9, '2026-12-14', 'UPPER', [{ code: 'UPPER' }], 8500, 'Timbang'),
  S(10, '2026-12-15', 'CARDIO 40 menit', [{ code: 'CARDIO', minutes: 40 }], 8500),
  S(11, '2026-12-16', 'LOWER', [{ code: 'LOWER' }], 8500, 'Timbang'),
  S(12, '2026-12-17', 'CARDIO 40 menit + CORE', [{ code: 'CARDIO', minutes: 40 }, { code: 'CORE' }], 8500),
  S(13, '2026-12-18', 'FBC', [{ code: 'FBC' }], 8500, 'Timbang'),
  S(14, '2026-12-19', 'BEBAS 30–60 menit', [{ code: 'BEBAS' }], 8500),
  S(15, '2026-12-20', 'REST', [{ code: 'REST' }], 8500, 'Ukur pinggang'),
  S(16, '2026-12-21', 'UPPER', [{ code: 'UPPER' }], 10000, 'Timbang'),
  S(17, '2026-12-22', 'CARDIO 40 menit', [{ code: 'CARDIO', minutes: 40 }], 10000),
  S(18, '2026-12-23', 'LOWER', [{ code: 'LOWER' }], 10000, 'Timbang'),
  S(19, '2026-12-24', 'CARDIO 40 menit + CORE', [{ code: 'CARDIO', minutes: 40 }, { code: 'CORE' }], 10000),
  S(20, '2026-12-25', 'FBC', [{ code: 'FBC' }], 10000, 'Timbang'),
  S(21, '2026-12-26', 'HIIT + BEBAS', [{ code: 'HIIT' }, { code: 'BEBAS' }], 10000),
  S(22, '2026-12-27', 'REST', [{ code: 'REST' }], 10000, 'Ukur pinggang'),
  S(23, '2026-12-28', 'UPPER', [{ code: 'UPPER' }], 10000, 'Timbang'),
  S(24, '2026-12-29', 'CARDIO 40 menit', [{ code: 'CARDIO', minutes: 40 }], 10000),
  S(25, '2026-12-30', 'LOWER', [{ code: 'LOWER' }], 10000, 'Timbang'),
  S(26, '2026-12-31', 'CARDIO 40 menit + CORE', [{ code: 'CARDIO', minutes: 40 }, { code: 'CORE' }], 10000),
  S(27, '2027-01-01', 'FBC', [{ code: 'FBC' }], 10000, 'Timbang'),
  S(28, '2027-01-02', 'HIIT + BEBAS', [{ code: 'HIIT' }, { code: 'BEBAS' }], 10000),
  S(29, '2027-01-03', 'REST', [{ code: 'REST' }], 10000, 'Ukur pinggang'),
  S(30, '2027-01-04', 'UPPER', [{ code: 'UPPER' }], 10000, 'Timbang akhir dan foto'),
];

/** Pembagian minggu untuk boss mingguan (hari 1-based, inklusif). */
export const WEEKS = [
  { week: 1, from: 1, to: 8 },
  { week: 2, from: 9, to: 15 },
  { week: 3, from: 16, to: 22 },
  { week: 4, from: 23, to: 30 },
];

export const PROGRAM_DAYS = 30;
