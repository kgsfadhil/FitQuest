import { useState } from 'react';
import { saveProfile } from '../lib/db';
import { DEFAULT_PROFILE } from '../data/program';
import type { Profile } from '../lib/types';
import { DateField, NumField } from '../components/Field';
import { isStandalone } from '../lib/pwa';
import { formatDateLong } from '../lib/dates';
import Character from '../components/Character';
import { BodyTypePicker, Swatches } from '../components/LookEditor';
import { OUTFIT_COLORS, SKIN_COLORS, paramsFor } from '../data/character';

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [p, setP] = useState<Profile>({ ...DEFAULT_PROFILE });
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((x) => ({ ...x, [k]: v }));
  const standalone = isStandalone();
  const steps = 6;
  const look = { skin: p.skinColor, outfit: p.outfitColor, cosmetics: [] };

  const finish = async () => {
    await saveProfile({ ...p, characterName: p.characterName.trim() || 'Pahlawan', onboardedAt: new Date().toISOString() });
  };

  return (
    <div className="flex h-full flex-col pt-safe pb-safe pl-safe pr-safe">
      <div className="flex gap-1.5 px-6 pt-4">
        {Array.from({ length: steps }, (_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-neon' : 'bg-line'}`} />
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {step === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="text-7xl">⚔️</div>
            <h1 className="mt-5 text-3xl font-extrabold text-white">
              Selamat datang di <span className="text-neon text-glow">FitQuest</span>
            </h1>
            <p className="mt-3 text-gray-400">
              30 hari ke depan, program turun berat badanmu jadi misi harian. Centang misi, kumpulkan XP, dan lihat karaktermu tumbuh.
            </p>
          </div>
        )}

        {step === 1 && (
          <div>
            <Character params={paramsFor(p.startBodyType, 1)} look={look} className="mx-auto -mt-2 h-48" />
            <h2 className="text-2xl font-bold text-white">Kasih nama karaktermu</h2>
            <p className="mt-1 text-gray-400">Dia akan tumbuh bareng kamu. Bisa diganti nanti.</p>
            <input
              autoFocus
              value={p.characterName}
              onChange={(e) => set('characterName', e.target.value.slice(0, 20))}
              placeholder="misal: Jagoan"
              enterKeyHint="next"
              onKeyDown={(e) => e.key === 'Enter' && setStep(2)}
              className="mt-6 w-full rounded-2xl bg-panel px-4 py-4 text-xl font-bold text-white outline-none ring-1 ring-line focus:ring-neon"
            />
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-2xl font-bold text-white">Tipe badan awal</h2>
            <p className="mt-1 mb-4 text-gray-400">Karakter naik tahap karena konsistensi latihan, bukan angka timbangan. Tahap 4 dan 5 sama untuk dua tipe.</p>
            <BodyTypePicker value={p.startBodyType} onChange={(v) => set('startBodyType', v)} look={look} />
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="text-2xl font-bold text-white">Warna {p.characterName.trim() || 'karaktermu'}</h2>
            <Character params={paramsFor(p.startBodyType, 1)} look={look} className="mx-auto my-2 h-56" />
            <div className="space-y-4 rounded-3xl bg-panel p-4">
              <Swatches label="Warna kulit" colors={SKIN_COLORS} value={p.skinColor} onChange={(c) => set('skinColor', c)} />
              <Swatches label="Warna baju" colors={OUTFIT_COLORS} value={p.outfitColor} onChange={(c) => set('outfitColor', c)} />
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="text-2xl font-bold text-white">Cek profilmu</h2>
            <p className="mt-1 text-gray-400">Sudah terisi dari rencana. Ubah kalau perlu.</p>
            <div className="mt-5 divide-y divide-line rounded-2xl bg-panel">
              <NumField label="Tinggi" unit="cm" value={p.heightCm} onChange={(v) => set('heightCm', v)} />
              <NumField label="Berat awal" unit="kg" decimal value={p.startWeightKg} onChange={(v) => set('startWeightKg', v)} />
              <NumField label="Target bulan ini" unit="kg" decimal value={p.monthTargetKg} onChange={(v) => set('monthTargetKg', v)} />
              <NumField label="Target akhir" unit="kg" decimal value={p.finalTargetKg} onChange={(v) => set('finalTargetKg', v)} />
              <DateField label="Tanggal mulai" value={p.startDate} onChange={(v) => set('startDate', v)} />
            </div>
            <p className="mt-3 text-sm text-gray-500">Mulai {formatDateLong(p.startDate)} · kalori {p.kcalMin}–{p.kcalMax} kkal · protein {p.proteinG} g</p>
          </div>
        )}

        {step === 5 && (
          <div>
            <h2 className="text-2xl font-bold text-white">Satu hal penting 📲</h2>
            {!standalone ? (
              <div className="mt-4 rounded-2xl bg-panel p-4">
                <p className="font-semibold text-white">Pasang ke Home Screen dulu:</p>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-gray-300">
                  <li>Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas) di Safari.</li>
                  <li>Pilih <b>Add to Home Screen</b> / <b>Tambah ke Layar Utama</b>.</li>
                  <li>Ketuk <b>Add</b>, lalu buka FitQuest dari ikonnya.</li>
                </ol>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl bg-lime/10 p-4 text-lime">✅ Mantap, FitQuest sudah terbuka dari Home Screen.</div>
            )}
            <div className="mt-3 rounded-2xl border border-amber/40 bg-amber/10 p-4 text-sm text-amber">
              Selalu buka dari <b>ikon di Home Screen</b>. Data di sana terpisah dari tab Safari biasa, jadi catatanmu bisa "hilang" kalau dibuka dari Safari.
            </div>
            <div className="mt-3 rounded-2xl bg-panel p-4 text-sm text-gray-300">
              <p className="font-semibold text-white">⏰ Pengingat harian</p>
              <p className="mt-1">Belum ada notifikasi di versi ini. Buat pengingat berulang di aplikasi <b>Reminders</b>, misalnya pukul 20.30 "Isi misi FitQuest".</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3 px-6 pb-4">
        {step > 0 && (
          <button onClick={() => setStep(step - 1)} className="min-h-14 flex-1 rounded-2xl bg-panel font-semibold">
            Kembali
          </button>
        )}
        <button
          onClick={() => (step < steps - 1 ? setStep(step + 1) : finish())}
          className="min-h-14 flex-[2] rounded-2xl bg-neon text-lg font-bold text-bg"
        >
          {step === 0 ? 'Ayo mulai' : step < steps - 1 ? 'Lanjut' : 'Mulai petualangan'}
        </button>
      </div>
    </div>
  );
}
