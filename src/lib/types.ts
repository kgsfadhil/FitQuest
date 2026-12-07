import type { SessionCode } from '../data/program';

export interface Profile {
  characterName: string;
  startBodyType: 'kurus' | 'berisi';
  skinColor: string;
  outfitColor: string;
  equippedCosmetics: string[];
  heightCm: number;
  startWeightKg: number;
  monthTargetKg: number;
  finalTargetKg: number;
  startDate: string; // 'YYYY-MM-DD'
  kcalMin: number;
  kcalMax: number;
  proteinG: number;
  waterMl: number;
  sleepMinH: number;
  /** Gerakan pengganti pilihan pengguna: nama gerakan asli → nama alternatif. */
  exerciseSwaps?: Record<string, string>;
  /** Tempat latihan. 'home' = pakai versi rumah (tanpa alat / barang rumahan). */
  trainAt?: 'gym' | 'home';
  /** Pilihan gerakan saat Mode Rumah: slot → nama gerakan (atau nama slot = gerakan asli). */
  homeSwaps?: Record<string, string>;
}

export interface StoredProfile extends Profile {
  id: 'me';
  onboardedAt?: string;
}

export interface DayLog {
  date: string; // 'YYYY-MM-DD', primary key
  mainMissionDone: boolean;
  steps?: number;
  weightKg?: number;
  waistCm?: number;
  kcal?: number;
  proteinG?: number;
  waterMl: number;
  sleepH?: number;
  noSugaryDrink: boolean;
  note?: string;
  streakFreezeUsed?: boolean;
  /** Bagian sesi non-beban yang sudah selesai (CARDIO, HIIT, BEBAS). */
  partsDone?: SessionCode[];
  /** Sesi tambahan di luar jadwal (misalnya nge-gym di hari cardio). */
  extraParts?: SessionCode[];
}

export interface SetLog {
  id?: number;
  date: string;
  session: 'FBA' | 'FBB' | 'FBC' | 'UPPER' | 'LOWER' | 'CORE';
  exercise: string; // gerakan yang benar-benar dilakukan
  /** Nama gerakan asli di program kalau diganti alternatif (kosong = sama dengan exercise). */
  slot?: string;
  setIndex: number;
  weightKg?: number;
  reps?: number;
  done: boolean;
}

export interface SeenEvent {
  id: string;
  seenAt: string;
}

export const emptyDayLog = (date: string): DayLog => ({
  date,
  mainMissionDone: false,
  waterMl: 0,
  noSugaryDrink: false,
});
