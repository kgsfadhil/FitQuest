import { useEffect, useState } from 'react';
import { animate, AnimatePresence, motion } from 'framer-motion';
import Character from './Character';
import { markSeen, useGame } from '../lib/GameContext';
import { COSMETICS, STAGES } from '../lib/game';
import { mixParams, paramsFor } from '../data/character';
import { sounds, unlockAudio } from '../lib/audio';
import type { GameEvent } from '../lib/events';
import type { StoredProfile } from '../lib/types';

/** Menampilkan event (naik level, evolusi, badge) satu per satu, masing-masing hanya sekali. */
export default function Celebrations({ profile }: { profile: StoredProfile }) {
  const { events } = useGame();
  const ev = events[0];
  return <AnimatePresence mode="wait">{ev && <EventView key={ev.id} ev={ev} profile={profile} />}</AnimatePresence>;
}

function EventView({ ev, profile }: { ev: GameEvent; profile: StoredProfile }) {
  const close = () => {
    unlockAudio();
    void markSeen(ev.covers);
  };
  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 px-6 pt-safe pb-safe"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
    >
      {ev.kind === 'stage' ? (
        <Evolution ev={ev} profile={profile} onClose={close} />
      ) : ev.kind === 'level' ? (
        <LevelUp level={ev.level} profile={profile} onClose={close} />
      ) : (
        <BadgeView ev={ev} onClose={close} />
      )}
    </motion.div>
  );
}

function Rays({ color = '#22d3ee' }: { color?: string }) {
  return (
    <motion.svg viewBox="-100 -100 200 200" className="pointer-events-none absolute inset-0 m-auto h-[140%] w-[140%] opacity-40" animate={{ rotate: 360 }} transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}>
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M 0 0 L -8 -100 L 8 -100 Z" fill={color} transform={`rotate(${i * 30})`} opacity={0.5} />
      ))}
    </motion.svg>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-panel p-6 text-center glow"
      initial={{ scale: 0.8, y: 30 }}
      animate={{ scale: 1, y: 0 }}
      exit={{ scale: 0.9, opacity: 0, transition: { duration: 0.15 } }}
      transition={{ type: 'spring', damping: 16, stiffness: 220 }}
    >
      {children}
    </motion.div>
  );
}

function LevelUp({ level, profile, onClose }: { level: number; profile: StoredProfile; onClose: () => void }) {
  const { params, look } = useGame();
  const [jump, setJump] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setJump(1), 250);
    sounds.finished();
    return () => clearTimeout(t);
  }, []);
  return (
    <Panel>
      <Rays color="#a3e635" />
      <div className="relative">
        <div className="text-sm font-bold uppercase tracking-widest text-lime">Naik level!</div>
        <div className="mt-1 text-6xl font-black text-white text-glow">Level {level}</div>
        <Character params={params} look={look} jumpKey={jump} className="mx-auto mt-2 h-56" />
        <p className="text-gray-300">{profile.characterName} makin kuat. Pertahankan!</p>
        <button onClick={onClose} className="mt-4 min-h-12 w-full rounded-2xl bg-lime font-bold text-bg">
          Mantap!
        </button>
      </div>
    </Panel>
  );
}

function Evolution({ ev, profile, onClose }: { ev: Extract<GameEvent, { kind: 'stage' }>; profile: StoredProfile; onClose: () => void }) {
  const { look } = useGame();
  const from = paramsFor(profile.startBodyType, ev.from);
  const to = paramsFor(profile.startBodyType, ev.to);
  const [t, setT] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const c = animate(0, 1, {
      delay: 0.8,
      duration: 1.5,
      ease: 'easeInOut',
      onUpdate: setT,
      onComplete: () => {
        setDone(true);
        sounds.finished();
      },
    });
    return () => c.stop();
  }, []);

  const name = STAGES[ev.to - 1].name;
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center text-center">
      <Rays />
      <motion.div
        className="absolute inset-0 m-auto h-72 w-72 rounded-full bg-neon/30 blur-3xl"
        animate={{ scale: done ? [1.6, 1.1] : [0.8, 1.3, 0.8], opacity: done ? 0.6 : [0.4, 0.9, 0.4] }}
        transition={{ duration: done ? 0.6 : 1, repeat: done ? 0 : Infinity }}
      />
      <motion.div
        className="relative"
        animate={t > 0 && t < 1 ? { filter: ['brightness(1)', 'brightness(2.2)', 'brightness(1)'] } : { filter: 'brightness(1)' }}
        transition={{ duration: 0.5, repeat: t > 0 && t < 1 ? Infinity : 0 }}
      >
        <Character params={mixParams(from, to, t)} look={look} className="h-80" />
      </motion.div>
      <AnimatePresence>
        {done && (
          <motion.div className="relative" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 12 }}>
            <div className="text-4xl font-black text-white text-glow">Evolusi!</div>
            <div className="mt-1 text-xl font-bold text-neon">
              Tahap {ev.to}: {name}
            </div>
            <button onClick={onClose} className="mt-5 min-h-12 w-64 rounded-2xl bg-neon font-bold text-bg">
              Keren!
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      {!done && <div className="relative mt-4 text-lg font-bold text-gray-300">{profile.characterName} sedang berevolusi…</div>}
    </div>
  );
}

function BadgeView({ ev, onClose }: { ev: Extract<GameEvent, { kind: 'badge' }>; onClose: () => void }) {
  const cosmetic = COSMETICS.find((c) => c.badge === ev.badge.id);
  const boss = ev.badge.id.startsWith('boss');
  useEffect(() => sounds.targetReached(), []);
  return (
    <Panel>
      <Rays color="#fbbf24" />
      <div className="relative">
        <div className="text-sm font-bold uppercase tracking-widest text-amber">{boss ? 'Boss dikalahkan!' : 'Badge baru!'}</div>
        <motion.div className="my-3 text-8xl" initial={{ rotate: -20, scale: 0.3 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', damping: 8 }}>
          {ev.badge.icon}
        </motion.div>
        <div className="text-2xl font-black text-white">{ev.badge.name}</div>
        <p className="mt-1 text-gray-400">{ev.badge.desc}</p>
        {boss && <p className="mt-2 font-bold text-lime">+100 XP</p>}
        {cosmetic && (
          <p className="mt-3 rounded-xl bg-neon/10 px-3 py-2 text-sm font-semibold text-neon">
            {cosmetic.icon} Kosmetik terbuka: {cosmetic.name}! Pakai di tab Karakter.
          </p>
        )}
        <button onClick={onClose} className="mt-4 min-h-12 w-full rounded-2xl bg-amber font-bold text-bg">
          Ambil
        </button>
      </div>
    </Panel>
  );
}
