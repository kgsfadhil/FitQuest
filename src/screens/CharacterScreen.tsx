import { useState } from 'react';
import Header from '../components/Header';
import Character from '../components/Character';
import Sheet from '../components/Sheet';
import { Swatches } from '../components/LookEditor';
import { useGame } from '../lib/GameContext';
import { useCelebrate } from '../lib/celebrate';
import { BADGES, COSMETICS, STAGES } from '../lib/game';
import { saveProfile } from '../lib/db';
import { OUTFIT_COLORS, SKIN_COLORS } from '../data/character';
import { formatDateShort } from '../lib/dates';
import { fmtNum } from '../lib/format';
import type { StoredProfile } from '../lib/types';

export default function CharacterScreen({ profile }: { profile: StoredProfile }) {
  const { game, stage, params, look } = useGame();
  const flexKey = useCelebrate((s) => s.flexKey);
  const [poke, setPoke] = useState(0);
  const [editOpen, setEditOpen] = useState(false);
  const next = STAGES[stage]; // tahap berikutnya (undefined kalau sudah 5)

  const toggleCosmetic = (id: string) => {
    const eq = new Set(profile.equippedCosmetics);
    if (eq.has(id)) eq.delete(id);
    else eq.add(id);
    void saveProfile({ equippedCosmetics: [...eq] });
  };

  return (
    <div className="pb-6">
      <Header title="Karakter" subtitle={`${profile.characterName} · Tahap ${stage} ${STAGES[stage - 1].name}`} />
      <div className="px-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-panel2 to-panel pt-2 glow">
          <button onClick={() => setPoke(poke + 1)} className="block w-full" aria-label="Flex!">
            <Character params={params} look={look} tired={game.tired} flexKey={flexKey + poke} className="mx-auto h-80" />
          </button>
          <div className="px-4 pb-4 text-center">
            <div className="text-2xl font-black text-white">{profile.characterName}</div>
            <div className="font-semibold text-neon">
              Tahap {stage}: {STAGES[stage - 1].name} · Level {game.level}
            </div>
            <button onClick={() => setEditOpen(true)} className="mt-2 min-h-11 rounded-xl bg-bg px-4 text-sm font-semibold text-gray-300">
              🎨 Ubah tampilan
            </button>
          </div>
        </div>

        {/* Tahap berikutnya */}
        <Section title="Tahap berikutnya">
          {next ? (
            <div>
              <div className="font-bold text-white">
                Tahap {next.stage}: {next.name}
              </div>
              <Req label={`Level ${next.level}`} value={game.level} target={next.level} />
              <Req label={next.stage === 5 ? `${next.sessions} sesi latihan (atau target berat akhir tercapai)` : `${next.sessions} sesi latihan`} value={game.sessions} target={next.sessions} done={next.stage === 5 && game.finalTargetReached} />
            </div>
          ) : (
            <p className="font-bold text-lime">🏆 Tahap maksimal! {profile.characterName} sudah jadi Beast.</p>
          )}
        </Section>

        {/* Stat */}
        <Section title="Stat">
          <Stat label="STR" desc="Kekuatan" value={game.stats.str} color="bg-pink" />
          <Stat label="END" desc="Stamina" value={game.stats.end} color="bg-neon" />
          <Stat label="DISC" desc="Disiplin" value={game.stats.disc} color="bg-lime" />
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <Mini value={fmtNum(game.totalXp)} label="Total XP" />
            <Mini value={`🔥 ${game.streak}`} label={`Terbaik ${game.bestStreak}`} />
            <Mini value={String(game.sessions)} label="Sesi" />
          </div>
        </Section>

        {/* Boss */}
        <Section title="Boss mingguan">
          <div className="space-y-2">
            {game.bosses.map((b) => {
              const badge = BADGES.find((x) => x.id === `boss${b.week}`)!;
              return (
                <div key={b.week} className="flex items-center gap-3">
                  <span className={`text-3xl ${b.defeated ? '' : 'grayscale'}`}>{badge.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold text-white">Minggu {b.week}</span>
                      <span className={b.defeated ? 'font-bold text-lime' : 'text-gray-400'}>{b.defeated ? 'Kalah! +100 XP' : `${b.done}/${b.total} sesi`}</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-bg">
                      <div className={`h-full rounded-full ${b.defeated ? 'bg-lime' : 'bg-pink'}`} style={{ width: `${(b.done / Math.max(1, b.total)) * 100}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-gray-500">Boss kalah kalau semua sesi beban dan cardio minggu itu selesai.</p>
        </Section>

        {/* Badge */}
        <Section title={`Badge (${Object.keys(game.badges).length}/${BADGES.length})`}>
          <div className="grid grid-cols-3 gap-2">
            {BADGES.map((b) => {
              const got = game.badges[b.id];
              return (
                <div key={b.id} className={`rounded-2xl p-2 text-center ${got ? 'bg-amber/10 ring-1 ring-amber/40' : 'bg-bg'}`}>
                  <div className={`text-3xl ${got ? '' : 'opacity-30 grayscale'}`}>{b.icon}</div>
                  <div className={`mt-1 text-xs font-bold leading-tight ${got ? 'text-white' : 'text-gray-500'}`}>{b.name}</div>
                  <div className="mt-0.5 text-[10px] leading-tight text-gray-500">{got ? formatDateShort(got) : b.desc}</div>
                </div>
              );
            })}
          </div>
        </Section>

        {/* Lemari kosmetik */}
        <Section title="Lemari kosmetik">
          <div className="grid grid-cols-2 gap-2">
            {COSMETICS.map((c) => {
              const unlocked = !!game.badges[c.badge];
              const on = profile.equippedCosmetics.includes(c.id);
              const badge = BADGES.find((b) => b.id === c.badge)!;
              return (
                <button
                  key={c.id}
                  disabled={!unlocked}
                  onClick={() => toggleCosmetic(c.id)}
                  className={`min-h-16 rounded-2xl p-3 text-left ${on ? 'bg-neon/15 ring-2 ring-neon' : 'bg-bg'} ${unlocked ? '' : 'opacity-50'}`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`text-2xl ${unlocked ? '' : 'grayscale'}`}>{unlocked ? c.icon : '🔒'}</span>
                    <span className="text-sm font-bold text-white">{c.name}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-gray-400">{unlocked ? (on ? 'Dipakai · ketuk untuk lepas' : 'Ketuk untuk pakai') : `Buka dengan badge ${badge.name}`}</div>
                </button>
              );
            })}
          </div>
        </Section>
      </div>

      {editOpen && <LookSheet profile={profile} onClose={() => setEditOpen(false)} />}
    </div>
  );
}

function LookSheet({ profile, onClose }: { profile: StoredProfile; onClose: () => void }) {
  const { params } = useGame();
  const [name, setName] = useState(profile.characterName);
  const [skin, setSkin] = useState(profile.skinColor);
  const [outfit, setOutfit] = useState(profile.outfitColor);
  return (
    <Sheet onClose={onClose}>
      <div className="flex gap-3">
        <Character params={params} look={{ skin, outfit, cosmetics: profile.equippedCosmetics }} className="h-40 w-28 shrink-0" idle={false} />
        <div className="min-w-0 flex-1 space-y-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 20))}
            className="w-full rounded-xl bg-bg px-3 py-2.5 font-bold text-white outline-none ring-1 ring-line focus:ring-neon"
            aria-label="Nama karakter"
          />
          <Swatches label="Kulit" colors={SKIN_COLORS} value={skin} onChange={setSkin} />
        </div>
      </div>
      <div className="mt-3">
        <Swatches label="Baju" colors={OUTFIT_COLORS} value={outfit} onChange={setOutfit} />
      </div>
      <button
        onClick={async () => {
          await saveProfile({ characterName: name.trim() || profile.characterName, skinColor: skin, outfitColor: outfit });
          onClose();
        }}
        className="mt-4 min-h-12 w-full rounded-2xl bg-neon font-bold text-bg"
      >
        Simpan
      </button>
    </Sheet>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <h2 className="mb-2 px-1 text-sm font-bold uppercase tracking-wider text-gray-400">{title}</h2>
      <div className="rounded-3xl bg-panel p-4">{children}</div>
    </section>
  );
}

function Req({ label, value, target, done }: { label: string; value: number; target: number; done?: boolean }) {
  const ok = done || value >= target;
  return (
    <div className="mt-2">
      <div className="flex justify-between text-sm">
        <span className={ok ? 'text-lime' : 'text-gray-300'}>
          {ok ? '✓ ' : ''}
          {label}
        </span>
        <span className="text-gray-400">
          {Math.min(value, target)}/{target}
        </span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-bg">
        <div className={`h-full rounded-full ${ok ? 'bg-lime' : 'bg-neon'}`} style={{ width: `${Math.min(100, (value / target) * 100)}%` }} />
      </div>
    </div>
  );
}

function Stat({ label, desc, value, color }: { label: string; desc: string; value: number; color: string }) {
  return (
    <div className="mb-2.5 flex items-center gap-3">
      <div className="w-12">
        <div className="text-sm font-black text-white">{label}</div>
        <div className="text-[10px] text-gray-500">{desc}</div>
      </div>
      <div className="h-3 flex-1 overflow-hidden rounded-full bg-bg">
        <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${value}%` }} />
      </div>
      <div className="w-8 text-right text-sm font-bold tabular-nums text-white">{value}</div>
    </div>
  );
}

function Mini({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-bg px-2 py-2">
      <div className="font-extrabold text-white">{value}</div>
      <div className="text-[11px] text-gray-500">{label}</div>
    </div>
  );
}
