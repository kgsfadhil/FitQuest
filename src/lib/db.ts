import Dexie, { type EntityTable } from 'dexie';
import type { DayLog, SeenEvent, SetLog, StoredProfile } from './types';
import type { DayPlan } from './plan';
import { sessionComplete } from './workout';
import { emptyDayLog } from './types';
import { DEFAULT_PROFILE } from '../data/program';

export const SCHEMA_VERSION = 1;

export class FitQuestDB extends Dexie {
  profile!: EntityTable<StoredProfile, 'id'>;
  days!: EntityTable<DayLog, 'date'>;
  sets!: EntityTable<SetLog, 'id'>;
  seen!: EntityTable<SeenEvent, 'id'>;

  constructor() {
    super('fitquest');
    this.version(SCHEMA_VERSION).stores({
      profile: 'id',
      days: 'date',
      sets: '++id, date, exercise, [exercise+date]',
      seen: 'id',
    });
  }
}

export const db = new FitQuestDB();

export async function getProfile(): Promise<StoredProfile> {
  const p = await db.profile.get('me');
  return p ?? { id: 'me', ...DEFAULT_PROFILE };
}

export async function saveProfile(patch: Partial<StoredProfile>): Promise<void> {
  const current = await getProfile();
  await db.profile.put({ ...current, ...patch, id: 'me' });
}

export async function updateDay(date: string, patch: Partial<DayLog>): Promise<void> {
  await db.transaction('rw', db.days, async () => {
    const current = (await db.days.get(date)) ?? emptyDayLog(date);
    await db.days.put({ ...current, ...patch, date });
  });
}

export async function resetAll(): Promise<void> {
  await db.transaction('rw', [db.profile, db.days, db.sets, db.seen], async () => {
    await Promise.all([db.profile.clear(), db.days.clear(), db.sets.clear(), db.seen.clear()]);
  });
}

/** Minta iOS supaya data tidak dihapus otomatis. */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (navigator.storage?.persist) {
      if (await navigator.storage.persisted?.()) return true;
      return await navigator.storage.persist();
    }
  } catch {
    /* abaikan */
  }
  return false;
}

/** Simpan satu set (unik per tanggal + sesi + slot gerakan + nomor set). */
export async function upsertSet(s: Omit<SetLog, 'id'>): Promise<void> {
  const slot = s.slot ?? s.exercise;
  await db.transaction('rw', db.sets, async () => {
    const existing = await db.sets
      .where('date')
      .equals(s.date)
      .filter((x) => x.session === s.session && (x.slot ?? x.exercise) === slot && x.setIndex === s.setIndex)
      .first();
    if (existing?.id != null) await db.sets.update(existing.id, s);
    else await db.sets.add(s);
  });
}

/** Set dari sesi terakhir sebelum `date` untuk satu gerakan (untuk isi otomatis). */
export async function lastSetsBefore(exercise: string, date: string): Promise<SetLog[]> {
  const prev = await db.sets
    .where('[exercise+date]')
    .between([exercise, ''], [exercise, date], true, false)
    .filter((s) => s.done)
    .last();
  if (!prev) return [];
  return db.sets
    .where('[exercise+date]')
    .equals([exercise, prev.date])
    .filter((s) => s.done)
    .sortBy('setIndex');
}

/**
 * Tandai misi utama selesai kalau semua bagian sesi sudah selesai.
 * Tidak pernah membatalkan tanda yang sudah ada. Return true kalau baru saja selesai.
 */
export async function syncMainMission(plan: DayPlan): Promise<boolean> {
  return db.transaction('rw', [db.days, db.sets], async () => {
    const log = (await db.days.get(plan.date)) ?? emptyDayLog(plan.date);
    if (log.mainMissionDone) return false;
    const sets = await db.sets.where('date').equals(plan.date).toArray();
    if (!sessionComplete(plan, sets, log.partsDone ?? [], log.extraParts ?? [])) return false;
    await db.days.put({ ...log, mainMissionDone: true });
    return true;
  });
}
