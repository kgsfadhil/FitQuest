import Character from './Character';
import { useGame } from '../lib/GameContext';
import { useCelebrate } from '../lib/celebrate';
import { STAGES } from '../lib/game';
import { useUI } from '../lib/store';
import { fmtNum } from '../lib/format';

export interface DailyProgress {
  label: string;
  xp: number;
  maxXp: number;
  done: number;
  total: number;
  perfect: boolean;
}

/** Bagian atas beranda: karakter besar, tahap, level, bar XP, streak, Streak Freeze, dan progres hari ini. */
export default function HeroCard({ name, daily }: { name: string; daily?: DailyProgress }) {
  const { game, stage, params, look } = useGame();
  const flexKey = useCelebrate((s) => s.flexKey);
  const setTab = useUI((s) => s.setTab);
  const span = game.nextLevelXp - game.levelStartXp;
  const pct = Math.min(100, ((game.totalXp - game.levelStartXp) / span) * 100);

  return (
    <div className="relative mb-3 overflow-hidden rounded-3xl bg-gradient-to-b from-panel2 to-panel p-3 glow">
      <div className="flex items-center gap-2">
        <button onClick={() => setTab('karakter')} className="relative -my-2 h-52 w-36 shrink-0" aria-label="Buka karakter">
          <Character params={params} look={look} tired={game.tired} flexKey={flexKey} className="h-full w-full" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="truncate text-xl font-extrabold text-white">{name}</div>
          <div className="text-sm font-semibold text-neon">
            Tahap {stage} · {STAGES[stage - 1].name}
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-lg font-black text-white">Lv {game.level}</span>
            <span className="text-xs text-gray-400">
              {fmtNum(game.totalXp - game.levelStartXp)} / {fmtNum(span)} XP
            </span>
          </div>
          <div id="xp-bar" className="mt-1 h-3 overflow-hidden rounded-full bg-bg">
            <div className="h-full rounded-full bg-gradient-to-r from-neon to-lime transition-all duration-700" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-2.5 flex gap-2">
            <span className="flex items-center gap-1 rounded-full bg-bg px-2.5 py-1 text-sm font-bold text-amber">
              🔥 {game.streak} <span className="text-xs font-semibold text-gray-400">hari</span>
            </span>
            <span className={`flex items-center gap-1 rounded-full bg-bg px-2.5 py-1 text-sm font-bold ${game.freezeAvailable ? 'text-neon' : 'text-gray-600'}`}>
              ❄️ {game.freezeAvailable} <span className="text-xs font-semibold text-gray-400">freeze</span>
            </span>
          </div>
          {game.tired && <p className="mt-2 text-xs text-gray-400">{name} kelihatan lesu… selesaikan satu misi untuk menyemangatinya!</p>}
        </div>
      </div>
      {daily && (
        <div className="mt-1 rounded-2xl bg-bg/60 px-3 py-2">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-gray-300">
              {daily.label}: <span className="text-neon">{daily.xp}</span>/{daily.maxXp} XP
            </span>
            <span className="text-gray-400">
              {daily.done}/{daily.total} misi
            </span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-bg">
            <div className="h-full rounded-full bg-lime transition-all duration-500" style={{ width: `${(daily.xp / daily.maxXp) * 100}%` }} />
          </div>
          {daily.perfect && <p className="mt-1 text-xs font-bold text-lime">⭐ Hari sempurna! +20 XP bonus</p>}
        </div>
      )}
    </div>
  );
}
