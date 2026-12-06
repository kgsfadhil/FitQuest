// Export/import semua data ke satu file JSON, plus parser URL import dari Shortcuts.
import { db, SCHEMA_VERSION } from './db';
import { isISODate } from './dates';
import type { DayLog, SeenEvent, SetLog, StoredProfile } from './types';

export const BACKUP_APP = 'fitquest';

export interface Backup {
  app: typeof BACKUP_APP;
  schemaVersion: number;
  exportedAt: string;
  profile: StoredProfile[];
  days: DayLog[];
  sets: SetLog[];
  seen: SeenEvent[];
}

export async function exportData(): Promise<Backup> {
  const [profile, days, sets, seen] = await Promise.all([
    db.profile.toArray(),
    db.days.toArray(),
    db.sets.toArray(),
    db.seen.toArray(),
  ]);
  return { app: BACKUP_APP, schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), profile, days, sets, seen };
}

export type ParseResult = { ok: true; backup: Backup } | { ok: false; error: string };

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/** Validasi isi file backup. Tidak menyentuh database. */
export function parseBackup(text: string): ParseResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'File bukan JSON yang valid.' };
  }
  if (!isObj(data) || data.app !== BACKUP_APP) return { ok: false, error: 'Ini bukan file backup FitQuest.' };
  if (typeof data.schemaVersion !== 'number') return { ok: false, error: 'Versi data tidak ditemukan.' };
  if (data.schemaVersion > SCHEMA_VERSION)
    return { ok: false, error: `File dari versi aplikasi yang lebih baru (v${data.schemaVersion}). Perbarui aplikasi dulu.` };
  if (data.schemaVersion < 1) return { ok: false, error: 'Versi data tidak dikenal.' };
  for (const k of ['profile', 'days', 'sets', 'seen'] as const) {
    if (!Array.isArray(data[k])) return { ok: false, error: `Bagian "${k}" tidak ada atau rusak.` };
  }
  const profile = data.profile as unknown[];
  if (profile.length > 1 || !profile.every((p) => isObj(p) && p.id === 'me' && typeof p.startDate === 'string'))
    return { ok: false, error: 'Data profil rusak.' };
  if (!(data.days as unknown[]).every((d) => isObj(d) && typeof d.date === 'string' && isISODate(d.date)))
    return { ok: false, error: 'Ada catatan harian yang rusak.' };
  if (
    !(data.sets as unknown[]).every(
      (s) => isObj(s) && typeof s.date === 'string' && typeof s.exercise === 'string' && typeof s.setIndex === 'number',
    )
  )
    return { ok: false, error: 'Ada catatan set yang rusak.' };
  if (!(data.seen as unknown[]).every((s) => isObj(s) && typeof s.id === 'string'))
    return { ok: false, error: 'Data event rusak.' };
  return { ok: true, backup: data as unknown as Backup };
}

/** Ganti SEMUA data dengan isi backup (dalam satu transaksi). */
export async function importData(b: Backup): Promise<void> {
  await db.transaction('rw', [db.profile, db.days, db.sets, db.seen], async () => {
    await Promise.all([db.profile.clear(), db.days.clear(), db.sets.clear(), db.seen.clear()]);
    await db.profile.bulkPut(b.profile);
    await db.days.bulkPut(b.days);
    await db.sets.bulkPut(b.sets);
    await db.seen.bulkPut(b.seen);
  });
}

export const backupFileName = (today: string) => `fitquest-backup-${today}.json`;

// ---------- Import dari Shortcuts ----------

export const STEPS_MAX = 100_000;
export const WEIGHT_MIN = 30;
export const WEIGHT_MAX = 250;

export interface ShortcutImport {
  date: string;
  steps?: number;
  weightKg?: number;
  errors: string[];
}

/**
 * Baca hash seperti `#/import?date=2026-12-07&steps=8234&weight=82.4`.
 * Return null kalau bukan route import.
 */
export function parseImportHash(hash: string, today: string): ShortcutImport | null {
  const m = /^#\/import(?:\?(.*))?$/.exec(hash.trim());
  if (!m) return null;
  const q = new URLSearchParams(m[1] ?? '');
  const errors: string[] = [];
  const out: ShortcutImport = { date: today, errors };

  const date = q.get('date')?.trim();
  if (date) {
    if (isISODate(date) && date <= today) out.date = date;
    else errors.push(`Tanggal "${date}" tidak valid, dipakai hari ini.`);
  }

  const num = (raw: string | null) => {
    if (raw == null || raw.trim() === '') return undefined;
    // Shortcuts bisa mengirim "8.234" atau "8,234" (pemisah ribuan) atau "82,4" (desimal)
    return Number(raw.trim().replace(/\s/g, ''));
  };

  const stepsRaw = q.get('steps');
  if (stepsRaw != null && stepsRaw.trim() !== '') {
    const t = stepsRaw.trim().replace(/\s/g, '');
    // "8.234" / "8,234" = pemisah ribuan; "8234.0" / "8234,5" = desimal
    const s = /^\d{1,3}([.,]\d{3})+$/.test(t) ? Number(t.replace(/[.,]/g, '')) : Number(t.replace(',', '.'));
    if (Number.isFinite(s) && s >= 0 && s <= STEPS_MAX) out.steps = Math.round(s);
    else errors.push(`Langkah "${stepsRaw}" di luar batas 0–100.000.`);
  }

  const weightRaw = q.get('weight');
  if (weightRaw != null && weightRaw.trim() !== '') {
    const w = num(weightRaw.replace(',', '.'));
    if (w != null && Number.isFinite(w) && w >= WEIGHT_MIN && w <= WEIGHT_MAX) out.weightKg = Math.round(w * 10) / 10;
    else errors.push(`Berat "${weightRaw}" di luar batas 30–250 kg.`);
  }
  return out;
}

/** Cari data import di teks bebas (misalnya hasil salin dari Shortcuts). */
export function parseImportText(text: string, today: string): ShortcutImport | null {
  const m = /import\?(\S*)/.exec(text);
  return m ? parseImportHash(`#/import?${m[1]}`, today) : null;
}
