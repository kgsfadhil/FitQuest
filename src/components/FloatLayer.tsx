import { AnimatePresence, motion } from 'framer-motion';
import { useCelebrate } from '../lib/celebrate';

/** Teks "+XP" yang melayang ke bar XP. */
export default function FloatLayer() {
  const floats = useCelebrate((s) => s.floats);
  const removeFloat = useCelebrate((s) => s.removeFloat);
  const bar = typeof document !== 'undefined' ? document.getElementById('xp-bar')?.getBoundingClientRect() : undefined;
  const tx = bar ? bar.left + bar.width * 0.6 : window.innerWidth / 2;
  const ty = bar ? bar.top + bar.height / 2 : 40;

  return (
    <div className="pointer-events-none fixed inset-0 z-50">
      <AnimatePresence>
        {floats.map((f) => (
          <motion.div
            key={f.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl font-black text-lime"
            style={{ left: 0, top: 0, textShadow: '0 0 12px rgb(163 230 53 / 0.8)' }}
            initial={{ x: f.x, y: f.y, scale: 0.6, opacity: 0 }}
            animate={{ x: [f.x, f.x, tx], y: [f.y, f.y - 40, ty], scale: [0.6, 1.3, 0.6], opacity: [0, 1, 0.2] }}
            transition={{ duration: 1.1, times: [0, 0.35, 1], ease: 'easeInOut' }}
            onAnimationComplete={() => removeFloat(f.id)}
          >
            +{f.xp} XP
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
