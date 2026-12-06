import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { computeGame, type GameState } from './game';
import { maxSeenStage, pendingEvents, type GameEvent } from './events';
import { useUI } from './store';
import { rapidLoss } from './progress';
import type { StoredProfile } from './types';
import { paramsFor } from '../data/character';
import type { CharacterLook } from '../components/Character';

interface GameCtx {
  game: GameState;
  /** Tahap yang ditampilkan: tidak pernah lebih rendah dari yang pernah dicapai. */
  stage: number;
  events: GameEvent[];
  look: CharacterLook;
  params: ReturnType<typeof paramsFor>;
  /** Penurunan rata-rata berat per minggu kalau terlalu cepat (batasan kesehatan). */
  rapidLossKg?: number;
}

const Ctx = createContext<GameCtx | null>(null);

export function GameProvider({ profile, children }: { profile: StoredProfile; children: ReactNode }) {
  const today = useUI((s) => s.today);
  const days = useLiveQuery(() => db.days.toArray(), []);
  const sets = useLiveQuery(() => db.sets.toArray(), []);
  const seenRows = useLiveQuery(() => db.seen.toArray(), []);

  const value = useMemo(() => {
    if (!days || !sets || !seenRows) return null;
    const game = computeGame(profile, days, sets, today);
    const seen = new Set(seenRows.map((s) => s.id));
    const stage = Math.max(game.stage, maxSeenStage(seen));
    return {
      game,
      stage,
      events: pendingEvents(game, seen),
      look: { skin: profile.skinColor, outfit: profile.outfitColor, cosmetics: profile.equippedCosmetics },
      params: paramsFor(profile.startBodyType, stage),
      rapidLossKg: rapidLoss(days, profile.startDate, today),
    };
  }, [profile, days, sets, seenRows, today]);

  if (!value) return null;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGame(): GameCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error('useGame di luar GameProvider');
  return v;
}

export async function markSeen(ids: string[]): Promise<void> {
  const seenAt = new Date().toISOString();
  await db.seen.bulkPut(ids.map((id) => ({ id, seenAt })));
}
