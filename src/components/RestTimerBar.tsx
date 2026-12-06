import { useTimers } from '../lib/timers';
import { useNow } from '../lib/useNow';
import { fmtClock } from '../lib/workout';

export default function RestTimerBar() {
  const rest = useTimers((s) => s.rest);
  const { adjustRest, clearRest } = useTimers.getState();
  const now = useNow(!!rest);
  if (!rest) return null;

  if (rest.finishedAt) {
    return (
      <div className="animate-fade-in border-t border-lime/40 bg-lime/15 px-4 py-3 text-center font-bold text-lime" onClick={clearRest}>
        ⏰ Istirahat selesai! Lanjut set berikutnya 💪
      </div>
    );
  }

  const remaining = (rest.endAt - now) / 1000;
  const pct = Math.max(0, Math.min(100, (remaining / rest.totalSec) * 100));
  return (
    <div className="animate-fade-in border-t border-line bg-panel2">
      <div className="h-1 bg-bg">
        <div className="h-full bg-neon transition-[width] duration-200" style={{ width: `${pct}%` }} />
      </div>
      <div className="flex items-center gap-2 px-3 py-1.5">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Istirahat</div>
          <div className="truncate text-xs text-gray-500">{rest.label}</div>
        </div>
        <div className="w-16 text-center text-2xl font-extrabold tabular-nums text-neon">{fmtClock(remaining)}</div>
        <button onClick={() => adjustRest(-15)} className="h-11 w-11 rounded-xl bg-bg text-sm font-bold">−15</button>
        <button onClick={() => adjustRest(15)} className="h-11 w-11 rounded-xl bg-bg text-sm font-bold">+15</button>
        <button onClick={clearRest} className="h-11 rounded-xl bg-bg px-3 text-sm font-bold text-pink">Lewati</button>
      </div>
    </div>
  );
}
