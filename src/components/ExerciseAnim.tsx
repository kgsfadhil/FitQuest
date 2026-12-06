import { useEffect, useRef, useState } from 'react';
import { animFor } from '../data/anims';
import { GROUND, poseAt, solve, type Anim, type Prop, type Pt, type Skeleton } from '../lib/figure';

const C = {
  near: '#e5e7eb',
  far: '#6b7280',
  weight: '#f472b6',
  cable: '#fbbf24',
  band: '#a3e635',
  gear: '#4b4b72',
  ground: '#2a2a48',
};

/** Animasi stick figure contoh gerakan. Tidak merender apa pun kalau gerakan belum punya animasi. */
export default function ExerciseAnim({ name, className = '', still = false }: { name: string; className?: string; still?: boolean }) {
  const anim = animFor(name);
  const [t, setT] = useState((anim?.period ?? 2.6) * 0.4);
  const raf = useRef(0);

  useEffect(() => {
    if (!anim || still) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const t0 = performance.now();
    const loop = (now: number) => {
      setT((now - t0) / 1000);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [anim, still]);

  if (!anim) return null;
  return <Figure anim={anim} sec={t} className={className} label={name} />;
}

export function Figure({ anim, sec, className = '', label }: { anim: Anim; sec: number; className?: string; label?: string }) {
  const s = solve(poseAt(anim, sec), anim.view ?? 'side');
  return (
    <svg viewBox={`0 ${-(anim.top ?? 0)} 200 ${140 + (anim.top ?? 0)}`} className={className} role="img" aria-label={label ? `Contoh gerakan ${label}` : undefined}>
      {anim.ground !== false && <line x1={6} y1={GROUND + 2} x2={194} y2={GROUND + 2} stroke={C.ground} strokeWidth={2} strokeLinecap="round" />}
      {(anim.props ?? []).filter(isStatic).map((p, i) => (
        <StaticProp key={i} p={p} />
      ))}
      <Body s={s} anim={anim} />
      {(anim.props ?? []).filter((p) => !isStatic(p)).map((p, i) => (
        <DynamicProp key={i} p={p} s={s} />
      ))}
    </svg>
  );
}

const isStatic = (p: Prop) => p[0] === 'line' || p[0] === 'rect' || p[0] === 'circle';

function StaticProp({ p }: { p: Prop }) {
  const st = { stroke: C.gear, strokeWidth: 3, strokeLinecap: 'round' as const, fill: 'none' };
  if (p[0] === 'line') return <line x1={p[1]} y1={p[2]} x2={p[3]} y2={p[4]} {...st} />;
  if (p[0] === 'rect') return <rect x={p[1]} y={p[2]} width={p[3]} height={p[4]} rx={2} fill={C.gear} />;
  if (p[0] === 'circle') return <circle cx={p[1]} cy={p[2]} r={p[3]} {...st} />;
  return null;
}

function seg(a: Pt, b: Pt, color: string, w: number, key?: string) {
  return <line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />;
}

function Body({ s, anim }: { s: Skeleton; anim: Anim }) {
  const front = anim.view === 'front';
  const limb = (pts: Pt[], color: string, w = 5) => pts.slice(1).map((p, i) => seg(pts[i], p, color, w, `${color}${i}${w}`));
  return (
    <g>
      {/* sisi jauh */}
      {limb([s.hipF, s.kneeF, s.ankleF, s.toeF], C.far)}
      {limb([s.shF, s.elbowF, s.handF], C.far)}
      {/* badan */}
      {seg(s.hip, s.neck, C.near, 6)}
      {front && seg(s.shN, s.shF, C.near, 5)}
      {front && seg(s.hipN, s.hipF, C.near, 5)}
      <circle cx={s.head[0]} cy={s.head[1]} r={8} fill={C.near} />
      {/* sisi dekat */}
      {limb([s.hipN, s.kneeN, s.ankleN, s.toeN], C.near)}
      {limb([s.shN, s.elbowN, s.handN], C.near)}
    </g>
  );
}

function DynamicProp({ p, s }: { p: Prop; s: Skeleton }) {
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const hands = (w: 'n' | 'f' | 'b'): Pt[] => (w === 'n' ? [s.handN] : w === 'f' ? [s.handF] : [s.handN, s.handF]);
  switch (p[0]) {
    case 'db': {
      const pts = p[1] === 'hip' ? [s.hip] : p[1] === 'foot' ? [s.ankleN] : hands(p[1]);
      return (
        <g>
          {pts.map((q, i) => (
            <g key={i}>
              <rect x={q[0] - 7} y={q[1] - 2} width={14} height={4} rx={1} fill={C.weight} />
              <rect x={q[0] - 8} y={q[1] - 5} width={4} height={10} rx={1.5} fill={C.weight} />
              <rect x={q[0] + 4} y={q[1] - 5} width={4} height={10} rx={1.5} fill={C.weight} />
            </g>
          ))}
        </g>
      );
    }
    case 'plate': {
      let c: Pt;
      if (p[1] === 'hands') c = mid(s.handN, s.handF);
      else if (p[1] === 'hip') c = [s.hip[0], s.hip[1] - 8];
      else {
        const rad = (s.tor * Math.PI) / 180;
        const sh = mid(s.shN, s.shF);
        c = [sh[0] - 5 * Math.cos(rad), sh[1] - 5 * Math.sin(rad)];
      }
      return (
        <g>
          <circle cx={c[0]} cy={c[1]} r={10} fill="none" stroke={C.weight} strokeWidth={4} />
          <circle cx={c[0]} cy={c[1]} r={2.5} fill={C.weight} />
        </g>
      );
    }
    case 'cable':
      return (
        <g>
          {hands(p[1]).map((h, i) => (
            <line key={i} x1={h[0]} y1={h[1]} x2={p[2]} y2={p[3]} stroke={C.cable} strokeWidth={1.5} strokeDasharray="3 2" />
          ))}
          <circle cx={p[2]} cy={p[3]} r={3} fill={C.cable} />
        </g>
      );
    case 'bandFeet':
      return (
        <g>
          {seg(s.handN, s.ankleN, C.band, 2)}
          {seg(s.handF, s.ankleF, C.band, 2)}
        </g>
      );
    case 'bandHands':
      return seg(s.handN, s.handF, C.band, 2.5);
    case 'grip':
      return (
        <g>
          {hands(p[1]).map((h, i) => (
            <circle key={i} cx={h[0]} cy={h[1]} r={3.5} fill={C.cable} />
          ))}
        </g>
      );
    case 'platform': {
      const dx = s.ankleN[0] - s.hip[0];
      const dy = s.ankleN[1] - s.hip[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const c: Pt = [s.ankleN[0] + (dx / len) * 4, s.ankleN[1] + (dy / len) * 4];
      return seg([c[0] - 16 * nx, c[1] - 16 * ny], [c[0] + 16 * nx, c[1] + 16 * ny], C.gear, 5);
    }
    case 'roller':
      return <circle cx={s.ankleN[0]} cy={s.ankleN[1] - 1} r={4.5} fill={C.gear} stroke={C.weight} strokeWidth={1.5} />;
    case 'towel':
      return <rect x={s.ankleN[0] - 6} y={GROUND - 2} width={14} height={3} rx={1} fill={C.band} />;
    case 'seat':
      return <rect x={s.hip[0] - 10} y={s.hip[1] + 4} width={20} height={5} rx={2} fill={C.gear} />;
    default:
      return null;
  }
}
