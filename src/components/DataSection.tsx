import { useRef, useState } from 'react';
import { backupFileName, exportData, importData, parseBackup, type Backup } from '../lib/backup';
import { useUI } from '../lib/store';
import { formatDateShort, todayISO } from '../lib/dates';
import { fmtNum } from '../lib/format';

/** Export / import semua data sebagai file JSON. */
export function DataSection() {
  const showToast = useUI((s) => s.showToast);
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [error, setError] = useState<string | null>(null);

  const doExport = async () => {
    const data = await exportData();
    const name = backupFileName(todayISO());
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    const file = new File([blob], name, { type: 'application/json' });
    // Di iPhone, share sheet memberi pilihan "Simpan ke File", AirDrop, dll.
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Backup FitQuest' });
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Backup diunduh');
  };

  const onFile = async (f: File | undefined) => {
    setError(null);
    setPending(null);
    if (!f) return;
    const r = parseBackup(await f.text());
    if (r.ok) setPending(r.backup);
    else setError(r.error);
    if (fileRef.current) fileRef.current.value = '';
  };

  const doImport = async () => {
    if (!pending) return;
    await importData(pending);
    setPending(null);
    showToast('Data berhasil dipulihkan');
    useUI.setState({ settingsOpen: false, tab: 'misi', selectedDate: todayISO() });
  };

  return (
    <>
      <button onClick={doExport} className="min-h-12 w-full px-4 text-left font-semibold text-neon">
        ⬇️ Export data (JSON)
      </button>
      <button onClick={() => fileRef.current?.click()} className="min-h-12 w-full px-4 text-left font-semibold text-neon">
        ⬆️ Import dari file JSON
      </button>
      <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      {error && <p className="px-4 py-3 text-sm text-pink">{error}</p>}
      {pending && (
        <div className="space-y-2 px-4 py-3 text-sm">
          <p className="text-gray-300">
            Backup tanggal <b>{formatDateShort(pending.exportedAt.slice(0, 10))}</b>: {fmtNum(pending.days.length)} hari,{' '}
            {fmtNum(pending.sets.length)} set.
          </p>
          <p className="text-amber">Semua data sekarang akan DIGANTI dengan isi file ini.</p>
          <div className="flex gap-2">
            <button onClick={() => setPending(null)} className="min-h-11 flex-1 rounded-xl bg-bg font-semibold text-gray-300">
              Batal
            </button>
            <button onClick={doImport} className="min-h-11 flex-1 rounded-xl bg-amber font-bold text-bg">
              Ganti data
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/** Panduan setup otomasi Shortcuts. */
export function ShortcutsGuide() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const base = `${window.location.origin}${import.meta.env.BASE_URL}#/import?steps=`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(base);
      setCopied(true);
    } catch {
      /* abaikan */
    }
  };
  return (
    <div>
      <button onClick={() => setOpen(!open)} className="flex min-h-12 w-full items-center justify-between px-4 text-left font-semibold text-white">
        <span>⚡ Panduan setup Shortcuts</span>
        <span className="text-gray-500">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="space-y-3 px-4 pb-4 text-sm text-gray-300">
          <p>Kirim langkah (dan berat) dari app Kesehatan otomatis setiap malam. Data tetap di iPhone, tidak lewat server.</p>
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Buka app <b>Shortcuts</b> → tab <b>Automation</b> → <b>+</b> → <b>Time of Day</b>, pukul <b>21.00</b>, setiap hari, pilih{' '}
              <b>Run Immediately</b>.
            </li>
            <li>
              Tambah aksi <b>Find Health Samples</b>: Type <b>Steps</b>, Start Date <b>is today</b>.
            </li>
            <li>
              Tambah aksi <b>Calculate Statistics</b>: <b>Sum</b> dari Health Samples.
            </li>
            <li>
              Tambah aksi <b>URL</b>, tempel alamat di bawah, lalu sisipkan variabel <b>Statistics Result</b> di ujungnya.
              <div className="mt-2 flex items-center gap-2">
                <code className="flex-1 break-all rounded-lg bg-bg px-2 py-1.5 text-xs text-neon">{base}</code>
                <button onClick={copy} className="min-h-11 shrink-0 rounded-lg bg-panel2 px-3 text-xs font-semibold">
                  {copied ? '✓' : 'Salin'}
                </button>
              </div>
            </li>
            <li>
              Tambah aksi <b>Copy to Clipboard</b> (isi: URL), lalu <b>Open URLs</b>.
            </li>
          </ol>
          <div className="rounded-xl bg-amber/10 p-3 text-amber">
            <b>Penting:</b> iPhone biasanya membuka link di Safari, bukan di app home screen, dan datanya terpisah. Karena itu ada
            langkah Copy to Clipboard: buka FitQuest dari home screen, lalu ketuk <b>📋 Tempel dari Shortcuts</b> di bawah daftar misi.
          </div>
          <p>
            <b>Opsional, berat badan:</b> tambah Find Health Samples <b>Weight</b> (Sort by Start Date, Latest First, Limit 1), lalu di
            URL tambahkan <code className="text-neon">&amp;weight=</code> + nilainya.
          </p>
          <p>
            <b>Pengingat:</b> PWA di iPhone tidak bisa kirim notifikasi. Tambahkan aksi <b>Show Notification</b> di otomasi yang sama, atau buat
            pengingat harian di app Reminders.
          </p>
        </div>
      )}
    </div>
  );
}
