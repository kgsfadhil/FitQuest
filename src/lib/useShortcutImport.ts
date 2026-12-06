import { useEffect } from 'react';
import { parseImportHash, parseImportText, type ShortcutImport } from './backup';
import { updateDay } from './db';
import { fmtNum } from './format';
import { formatDateShort, todayISO } from './dates';
import { useUI } from './store';

/** Simpan hasil import ke DayLog dan tampilkan toast. Return pesan yang ditampilkan. */
export async function applyImport(imp: ShortcutImport): Promise<string> {
  const patch: { steps?: number; weightKg?: number } = {};
  if (imp.steps != null) patch.steps = imp.steps;
  if (imp.weightKg != null) patch.weightKg = imp.weightKg;
  const parts: string[] = [];
  if (Object.keys(patch).length) {
    await updateDay(imp.date, patch);
    if (imp.steps != null) parts.push(`Langkah ${fmtNum(imp.steps)}`);
    if (imp.weightKg != null) parts.push(`berat ${fmtNum(imp.weightKg)} kg`);
  }
  let msg = parts.length
    ? `${parts.join(' & ')} tersimpan${imp.date !== todayISO() ? ` (${formatDateShort(imp.date)})` : ''}`
    : 'Tidak ada data yang bisa disimpan';
  if (imp.errors.length) msg += `. ${imp.errors.join(' ')}`;
  useUI.getState().showToast(msg, imp.errors.length ? 6000 : 3000);
  return msg;
}

/** Tempel dari clipboard (butuh ketukan pengguna di iOS). */
export async function importFromClipboard(): Promise<void> {
  const { showToast } = useUI.getState();
  try {
    const text = await navigator.clipboard.readText();
    const imp = parseImportText(text, todayISO());
    if (!imp) return showToast('Clipboard tidak berisi data dari Shortcuts', 3500);
    await applyImport(imp);
  } catch {
    showToast('Tidak bisa membaca clipboard', 3000);
  }
}

/** Tangani `#/import?...` saat app dibuka atau hash berubah, lalu hapus parameternya dari URL. */
export function useShortcutImport(): void {
  useEffect(() => {
    const handle = () => {
      const imp = parseImportHash(window.location.hash, todayISO());
      if (!imp) return;
      history.replaceState(null, '', window.location.pathname + window.location.search);
      void applyImport(imp);
    };
    handle();
    window.addEventListener('hashchange', handle);
    return () => window.removeEventListener('hashchange', handle);
  }, []);
}
