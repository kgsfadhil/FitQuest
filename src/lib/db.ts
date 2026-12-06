import Dexie, { type EntityTable } from 'dexie';
import type { DayLog, SeenEvent, SetLog, StoredProfile } from './types';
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
