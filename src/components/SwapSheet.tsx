import Sheet from './Sheet';
import type { Exercise } from '../data/program';
import { alternativesFor, type Swaps } from '../lib/workout';
import { saveProfile } from '../lib/db';
import { useUI } from '../lib/store';
import ExerciseAnim from './ExerciseAnim';

/** Pilih gerakan pengganti untuk satu slot. Pilihan diingat untuk sesi berikutnya. */
export default function SwapSheet({ slot, swaps, onClose }: { slot: Exercise; swaps: Swaps; onClose: () => void }) {
  const showToast = useUI((s) => s.showToast);
  const current = swaps[slot.name];
  const options = [{ name: slot.name, reps: slot.reps, tips: slot.tips, original: true }, ...alternativesFor(slot).map((a) => ({ ...a, original: false }))];

  const pick = async (name: string, original: boolean) => {
    const next = { ...swaps };
    if (original) delete next[slot.name];
    else next[slot.name] = name;
    await saveProfile({ exerciseSwaps: next });
    showToast(`Pakai: ${name}`);
    onClose();
  };

  return (
    <Sheet onClose={onClose}>
      <h2 className="text-lg font-bold text-white">Ganti gerakan</h2>
      <p className="mt-0.5 text-sm text-gray-400">Alat tidak ada atau sedang dipakai? Pilih pengganti. Pilihanmu diingat untuk sesi berikutnya.</p>
      <ul className="mt-3 max-h-[60vh] space-y-2 overflow-y-auto">
        {options.map((o) => {
          const active = o.original ? !current : current === o.name;
          return (
            <li key={o.name}>
              <button
                onClick={() => pick(o.name, o.original)}
                className={`flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left ${active ? 'bg-neon/15 ring-1 ring-neon' : 'bg-bg'}`}
              >
                <ExerciseAnim name={o.name} className="h-16 w-24 shrink-0 rounded-lg bg-panel" />
                <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-semibold ${active ? 'text-neon' : 'text-white'}`}>{o.name}</span>
                  {o.original && <span className="shrink-0 rounded-full bg-panel2 px-2 py-0.5 text-[10px] font-bold text-gray-400">PROGRAM</span>}
                </div>
                <div className="text-xs text-gray-400">
                  {slot.sets ? `${slot.sets} × ${o.reps ?? slot.reps}` : (o.reps ?? slot.reps)}
                  {o.tips ? ` · ${o.tips}` : ''}
                </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}
