import { BADGES, type GameState } from './game';

export type GameEvent =
  | { kind: 'level'; id: string; level: number; covers: string[] }
  | { kind: 'stage'; id: string; from: number; to: number; covers: string[] }
  | { kind: 'badge'; id: string; badge: (typeof BADGES)[number]; covers: string[] };

/** Tahap tertinggi yang pernah dilihat (karakter tidak pernah mundur tahap). */
export const maxSeenStage = (seen: Set<string>): number =>
  Math.max(1, ...[...seen].filter((s) => s.startsWith('stage:')).map((s) => Number(s.slice(6))));

/**
 * Event yang belum pernah ditampilkan, berurutan: naik level → evolusi → badge.
 * Beberapa level/tahap sekaligus digabung jadi satu event (yang tertinggi).
 */
export function pendingEvents(game: GameState, seen: Set<string>): GameEvent[] {
  const out: GameEvent[] = [];
  const levels = Array.from({ length: Math.max(0, game.level - 1) }, (_, i) => `level:${i + 2}`).filter((id) => !seen.has(id));
  if (levels.length) out.push({ kind: 'level', id: levels[levels.length - 1], level: game.level, covers: levels });

  const from = maxSeenStage(seen);
  if (game.stage > from) {
    const covers = Array.from({ length: game.stage - from }, (_, i) => `stage:${from + i + 1}`);
    out.push({ kind: 'stage', id: `stage:${game.stage}`, from, to: game.stage, covers });
  }

  for (const b of BADGES) {
    const id = `badge:${b.id}`;
    if (game.badges[b.id] && !seen.has(id)) out.push({ kind: 'badge', id, badge: b, covers: [id] });
  }
  return out;
}
