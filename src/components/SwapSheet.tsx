import { useLiveQuery } from 'dexie-react-hooks';
import Sheet from './Sheet';
import type { Exercise } from '../data/program';
import type { Alternative } from '../data/alternatives';
import { gymAlternatives, homeAlternatives, type Swaps } from '../lib/workout';
import { db, saveProfile } from '../lib/db';
import { useUI } from '../lib/store';
import ExerciseAnim from './ExerciseAnim';

interface Option extends Alternative {
  original: boolean;
}

/** Pilih gerakan pengganti untuk satu slot. Pilihan diingat per tempat latihan (gym / rumah). */
export default function SwapSheet({ slot, swaps, onClose }: { slot: Exercise; swaps: Swaps; onClose: () => void }) {
  const showToast = useUI((s) => s.showToast);
  const profile = useLiveQuery(() => db.profile.get('me'), []);
  if (!profile) return null;
  const home = profile.trainAt === 'home';
  const current = swaps[slot.name] ?? slot.name;

  const original: Option = { name: slot.name, reps: slot.reps, tips: slot.tips, original: true };
  const homeOpts: Option[] = homeAlternatives(slot)
    .filter((a) => a.name !== slot.name)
    .map((a) => ({ ...a, original: false }));
  const homeNames = new Set(homeOpts.map((o) => o.name));
  const gymOpts: Option[] = [original, ...gymAlternatives(slot).filter((a) => !homeNames.has(a.name)).map((a) => ({ ...a, original: false }))];
  const groups = home
    ? [
        { title: '🏠 Di rumah', items: homeOpts },
        { title: '🏋️ Kalau ada alat', items: gymOpts },
      ]
    : [
        { title: '🏋️ Di gym', items: gymOpts },
        { title: '🏠 Tanpa alat / barang rumahan', items: homeOpts },
      ];

  const pick = async (o: Option) => {
    if (home) {
      await saveProfile({ homeSwaps: { ...(profile.homeSwaps ?? {}), [slot.name]: o.name } });
    } else {
      const next = { ...(profile.exerciseSwaps ?? {}) };
      if (o.original) delete next[slot.name];
      else next[slot.name] = o.name;
      await saveProfile({ exerciseSwaps: next });
    }
    showToast(`Pakai: ${o.name}`);
    onClose();
  };

  return (
    <Sheet onClose={onClose}>
      <h2 className="text-lg font-bold text-white">Ganti gerakan</h2>
      <p className="mt-0.5 text-sm text-gray-400">
        Alat tidak ada atau sedang dipakai? Pilih pengganti. Pilihanmu diingat untuk sesi berikutnya{home ? ' (khusus Mode Rumah)' : ''}.
      </p>
      <div className="mt-3 max-h-[60vh] overflow-y-auto">
        {groups.map(
          (g) =>
            g.items.length > 0 && (
              <div key={g.title} className="mb-3">
                <h3 className="mb-1.5 px-1 text-xs font-bold uppercase tracking-wider text-gray-500">{g.title}</h3>
                <ul className="space-y-2">
                  {g.items.map((o) => {
                    const active = current === o.name;
                    return (
                      <li key={o.name}>
                        <button
                          onClick={() => pick(o)}
                          className={`flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left ${active ? 'bg-neon/15 ring-1 ring-neon' : 'bg-bg'}`}
                        >
                          <ExerciseAnim name={o.name} className="h-16 w-24 shrink-0 rounded-lg bg-panel" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className={`font-semibold ${active ? 'text-neon' : 'text-white'}`}>{o.name}</span>
                              {o.original && <Tag>PROGRAM</Tag>}
                              {!o.original && o.bw && <Tag>TANPA ALAT</Tag>}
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
              </div>
            ),
        )}
      </div>
    </Sheet>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="shrink-0 rounded-full bg-panel2 px-2 py-0.5 text-[10px] font-bold text-gray-400">{children}</span>;
}
