import Character, { type CharacterLook } from './Character';
import { OUTFIT_COLORS, SKIN_COLORS, paramsFor } from '../data/character';

/** Pilihan nama, tipe badan, warna kulit, dan warna baju karakter. */
export function Swatches({ colors, value, onChange, label }: { colors: string[]; value: string; onChange: (c: string) => void; label: string }) {
  return (
    <div>
      <div className="mb-1.5 text-sm font-semibold text-gray-300">{label}</div>
      <div className="flex flex-wrap gap-2.5">
        {colors.map((c) => (
          <button
            key={c}
            onClick={() => onChange(c)}
            className={`h-11 w-11 rounded-full ring-offset-2 ring-offset-panel transition ${value === c ? 'scale-110 ring-2 ring-white' : ''}`}
            style={{ background: c }}
            aria-label={`Warna ${c}`}
          />
        ))}
      </div>
    </div>
  );
}

export function BodyTypePicker({
  value,
  onChange,
  look,
}: {
  value: 'kurus' | 'berisi';
  onChange: (v: 'kurus' | 'berisi') => void;
  look: CharacterLook;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {(['kurus', 'berisi'] as const).map((t) => (
        <button
          key={t}
          onClick={() => onChange(t)}
          className={`rounded-3xl p-2 pb-3 ${value === t ? 'bg-neon/15 ring-2 ring-neon' : 'bg-panel'}`}
        >
          <Character params={paramsFor(t, 1)} look={look} className="mx-auto h-48" idle={false} />
          <div className={`font-bold ${value === t ? 'text-neon' : 'text-white'}`}>{t === 'kurus' ? 'Kurus' : 'Berisi'}</div>
          <div className="text-xs text-gray-400">{t === 'kurus' ? 'Badan tipis, tumbuh berotot' : 'Perut buncit, mengecil dulu lalu berotot'}</div>
        </button>
      ))}
    </div>
  );
}

export const SKINS = SKIN_COLORS;
export const OUTFITS = OUTFIT_COLORS;
