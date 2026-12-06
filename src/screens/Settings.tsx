import { useState } from 'react';
import { resetAll, saveProfile } from '../lib/db';
import { useUI } from '../lib/store';
import type { StoredProfile } from '../lib/types';
import { DateField, NumField } from '../components/Field';
import { DataSection, ShortcutsGuide } from '../components/DataSection';

export default function Settings({ profile }: { profile: StoredProfile }) {
  const close = () => useUI.getState().setSettingsOpen(false);
  const showToast = useUI((s) => s.showToast);
  const [p, setP] = useState<StoredProfile>(profile);
  const [resetStep, setResetStep] = useState(0);
  const set = <K extends keyof StoredProfile>(k: K, v: StoredProfile[K]) => setP((x) => ({ ...x, [k]: v }));

  const save = async () => {
    await saveProfile({ ...p, characterName: p.characterName.trim() || profile.characterName });
    showToast('Pengaturan tersimpan');
    close();
  };

  const doReset = async () => {
    if (resetStep < 2) return setResetStep(resetStep + 1);
    await resetAll();
    useUI.setState({ settingsOpen: false, tab: 'misi' });
  };

  return (
    <div className="animate-fade-in fixed inset-0 z-30 flex flex-col bg-bg pt-safe pl-safe pr-safe">
      <div className="flex items-center justify-between px-4 py-2">
        <button onClick={close} className="min-h-11 px-1 text-neon">
          Tutup
        </button>
        <h1 className="text-lg font-bold text-white">Pengaturan</h1>
        <button onClick={save} className="min-h-11 px-1 font-bold text-neon">
          Simpan
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-safe">
        <Section title="Karakter">
          <label className="flex min-h-12 items-center justify-between gap-3 px-4 py-2">
            <span className="text-sm text-gray-300">Nama</span>
            <input
              value={p.characterName}
              onChange={(e) => set('characterName', e.target.value.slice(0, 20))}
              className="w-40 rounded-lg bg-bg px-2 py-1.5 text-right font-semibold text-white outline-none ring-1 ring-line focus:ring-neon"
            />
          </label>
        </Section>
        <Section title="Target harian">
          <NumField label="Kalori minimum" unit="kkal" value={p.kcalMin} onChange={(v) => set('kcalMin', v)} />
          <NumField label="Kalori maksimum" unit="kkal" value={p.kcalMax} onChange={(v) => set('kcalMax', v)} />
          <NumField label="Protein" unit="g" value={p.proteinG} onChange={(v) => set('proteinG', v)} />
        </Section>
        <Section title="Profil">
          <NumField label="Tinggi" unit="cm" value={p.heightCm} onChange={(v) => set('heightCm', v)} />
          <NumField label="Berat awal" unit="kg" decimal value={p.startWeightKg} onChange={(v) => set('startWeightKg', v)} />
          <NumField label="Target bulan ini" unit="kg" decimal value={p.monthTargetKg} onChange={(v) => set('monthTargetKg', v)} />
          <NumField label="Target akhir" unit="kg" decimal value={p.finalTargetKg} onChange={(v) => set('finalTargetKg', v)} />
          <DateField label="Tanggal mulai" value={p.startDate} onChange={(v) => set('startDate', v)} />
        </Section>

        <Section title="Data">
          <DataSection />
        </Section>
        <Section title="Apple Health">
          <ShortcutsGuide />
        </Section>

        <Section title="Zona bahaya">
          <button onClick={doReset} className="min-h-12 w-full px-4 text-left font-semibold text-pink">
            {resetStep === 0 ? 'Reset semua data' : resetStep === 1 ? 'Yakin? Semua catatan akan terhapus. Ketuk lagi.' : 'Terakhir: ketuk untuk HAPUS SEMUA'}
          </button>
          {resetStep > 0 && (
            <button onClick={() => setResetStep(0)} className="min-h-12 w-full px-4 text-left text-gray-400">
              Batal
            </button>
          )}
        </Section>

        <p className="mt-4 mb-6 px-1 text-sm text-gray-400">
          Aplikasi ini bukan pengganti saran medis. Konsultasikan ke dokter kalau punya kondisi kesehatan tertentu.
        </p>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <h2 className="mb-1.5 px-1 text-xs font-bold uppercase tracking-wider text-gray-500">{title}</h2>
      <div className="divide-y divide-line rounded-2xl bg-panel">{children}</div>
    </section>
  );
}
