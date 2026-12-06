import { useEffect, useRef, useState } from 'react';
import { animate, motion, useAnimationControls } from 'framer-motion';
import type { CharParams, Expression } from '../data/character';

export interface CharacterLook {
  skin: string;
  outfit: string;
  cosmetics: string[];
}

type P = [number, number];
const lerpP = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  return `rgb(${c(n >> 16)}, ${c((n >> 8) & 255)}, ${c(n & 255)})`;
}

/**
 * Karakter FitQuest (tampak depan, seluruh badan).
 * - flexKey berubah → pose flex sebentar
 * - jumpKey berubah → lompat kecil
 */
export default function Character({
  params,
  look,
  tired = false,
  flexKey,
  jumpKey,
  className = '',
  idle = true,
}: {
  params: CharParams;
  look: CharacterLook;
  tired?: boolean;
  flexKey?: number;
  jumpKey?: number;
  className?: string;
  idle?: boolean;
}) {
  const [flex, setFlex] = useState(0);
  const jump = useAnimationControls();
  const first = useRef(true);

  useEffect(() => {
    if (!flexKey) return;
    const c = animate(0, 1, {
      duration: 1.5,
      ease: 'linear',
      onUpdate: (t) => setFlex(t < 0.2 ? t / 0.2 : t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3),
    });
    return () => c.stop();
  }, [flexKey]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (jumpKey) void jump.start({ y: [0, -26, 0, -8, 0], transition: { duration: 0.8, times: [0, 0.35, 0.6, 0.8, 1] } });
  }, [jumpKey, jump]);

  const p = { ...params, posture: params.posture + (tired ? 4 : 0) };
  const expression: Expression = flex > 0.3 ? (p.expression === 'unsure' ? 'confident' : 'fierce') : tired ? 'tired' : p.expression;
  const cos = new Set(look.cosmetics);
  const skin = look.skin;
  const skinDark = shade(skin, -0.12);
  const outfit = look.outfit;
  const outfitDark = shade(outfit, -0.18);

  const cx = 100;
  const headY = 50 + p.posture;
  const SY = 94 + p.posture * 0.7; // garis bahu
  const S = p.shoulder;
  const W = p.waist;
  const WY = 166;
  const HY = 184;
  const chestY = SY + 40;
  const bellyBulge = p.belly * 16;

  // Lengan: idle ↔ flex
  const armPts = (side: 1 | -1) => {
    const sh: P = [cx + side * (S - 5), SY + 8];
    const inward = p.posture * 0.8;
    const elbowIdle: P = [cx + side * (S + 3 + p.arm * 0.25 + bellyBulge * 0.3 - inward * 0.3), SY + 48];
    const handIdle: P = [cx + side * (S + 4 + bellyBulge * 0.4 - inward), SY + 88];
    const elbowFlex: P = [cx + side * (S + 32), SY + 6];
    const handFlex: P = [cx + side * (S + 24), SY - 30];
    return { sh, elbow: lerpP(elbowIdle, elbowFlex, flex), hand: lerpP(handIdle, handFlex, flex) };
  };

  const torsoPath = [
    `M ${cx - S + 6} ${SY - 4}`,
    `Q ${cx} ${SY - 12} ${cx + S - 6} ${SY - 4}`,
    `Q ${cx + S + 2} ${SY} ${cx + S} ${SY + 14}`,
    `L ${cx + S - 6 - (1 - p.chest) * 5} ${chestY}`,
    `Q ${cx + W + bellyBulge * 1.3} ${(chestY + WY) / 2 + 8} ${cx + W} ${WY}`,
    `L ${cx + W + 2} ${HY}`,
    `L ${cx - W - 2} ${HY}`,
    `L ${cx - W} ${WY}`,
    `Q ${cx - W - bellyBulge * 1.3} ${(chestY + WY) / 2 + 8} ${cx - S + 6 + (1 - p.chest) * 5} ${chestY}`,
    `L ${cx - S} ${SY + 14}`,
    `Q ${cx - S - 2} ${SY} ${cx - S + 6} ${SY - 4} Z`,
  ].join(' ');

  const legX = W * 0.5 + 3;
  const tank = cos.has('tank');

  const Arm = ({ side }: { side: 1 | -1 }) => {
    const { sh, elbow, hand } = armPts(side);
    const bicep = lerpP(sh, elbow, 0.55);
    const ang = (Math.atan2(elbow[1] - sh[1], elbow[0] - sh[0]) * 180) / Math.PI;
    const bulge = p.arm * 0.5 + p.chest * 3 + flex * p.chest * 3;
    return (
      <g>
        <path d={`M ${sh[0]} ${sh[1]} L ${elbow[0]} ${elbow[1]} L ${hand[0]} ${hand[1]}`} stroke={skin} strokeWidth={p.arm} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <ellipse cx={bicep[0]} cy={bicep[1]} rx={bulge} ry={p.arm * 0.62} transform={`rotate(${ang} ${bicep[0]} ${bicep[1]})`} fill={skin} />
        {p.chest > 0.45 && (
          <path
            d={`M ${bicep[0] - side * 2} ${bicep[1] - 2} q ${side * 3} ${3} ${side * 6} ${0}`}
            stroke={skinDark}
            strokeWidth={1.2}
            fill="none"
            opacity={0.5}
            transform={`rotate(${ang} ${bicep[0]} ${bicep[1]})`}
          />
        )}
        {!tank && <path d={`M ${sh[0]} ${sh[1]} L ${lerpP(sh, elbow, 0.42).join(' ')}`} stroke={outfit} strokeWidth={p.arm + 5} strokeLinecap="round" />}
        <circle cx={hand[0]} cy={hand[1]} r={p.arm * 0.5 + 2.5} fill={skin} />
      </g>
    );
  };

  const face = <Face expression={expression} y={headY} />;

  return (
    <motion.svg viewBox="0 0 200 280" className={className} animate={jump} style={{ overflow: 'visible' }} role="img" aria-label="Karakter">
      <defs>
        <radialGradient id="aura" cx="50%" cy="55%" r="50%">
          <stop offset="0" stopColor="#22d3ee" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="#a3e635" stopOpacity="0.18" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
      </defs>

      {p.aura > 0.01 && (
        <motion.ellipse
          cx={cx}
          cy={150}
          rx={95}
          ry={135}
          fill="url(#aura)"
          initial={{ opacity: p.aura * 0.6 }}
          animate={idle ? { opacity: [p.aura * 0.5, p.aura, p.aura * 0.5], scale: [0.97, 1.03, 0.97] } : undefined}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '100px 150px' }}
        />
      )}

      {/* bayangan */}
      <ellipse cx={cx} cy={270} rx={52} ry={6} fill="#000" opacity={0.35} />

      {/* kaki */}
      {[-1, 1].map((side) => (
        <g key={side}>
          <path d={`M ${cx + side * legX} ${HY + 18} L ${cx + side * (legX + 2)} ${258}`} stroke={skin} strokeWidth={p.leg} strokeLinecap="round" />
          {cos.has('shoes') ? (
            <g>
              <ellipse cx={cx + side * (legX + 6)} cy={264} rx={13} ry={7} fill="#a3e635" />
              <path d={`M ${cx + side * (legX - 2)} 262 l ${side * 12} 2`} stroke="#fff" strokeWidth={2} strokeLinecap="round" />
              <rect x={cx + side * (legX + 6) - 13} y={268} width={26} height={3} rx={1.5} fill="#fff" />
            </g>
          ) : (
            <ellipse cx={cx + side * (legX + 6)} cy={265} rx={12} ry={6} fill="#4b5563" />
          )}
        </g>
      ))}

      <motion.g
        animate={idle ? { scaleY: [1, 1.018, 1] } : undefined}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: `100px ${HY}px` }}
      >
        {/* celana */}
        <path
          d={`M ${cx - W - 3} ${HY - 10} L ${cx + W + 3} ${HY - 10} L ${cx + W + 6} ${HY + 30} L ${cx + 3} ${HY + 30} L ${cx} ${HY + 12} L ${cx - 3} ${HY + 30} L ${cx - W - 6} ${HY + 30} Z`}
          fill="#374151"
        />
        {/* leher */}
        <rect x={cx - 8 - p.chest * 3} y={headY + 18} width={16 + p.chest * 6} height={SY - headY - 14} rx={6} fill={skinDark} />

        {/* baju */}
        {tank && (
          <>
            <circle cx={cx - S + 6} cy={SY + 6} r={p.arm * 0.7 + 3} fill={skin} />
            <circle cx={cx + S - 6} cy={SY + 6} r={p.arm * 0.7 + 3} fill={skin} />
          </>
        )}
        <path d={torsoPath} fill={outfit} />
        {tank && (
          <>
            <path d={`M ${cx - S + 4} ${SY - 4} Q ${cx - S + 14} ${SY + 22} ${cx - S + 8} ${chestY - 4} L ${cx - S - 2} ${chestY - 4} L ${cx - S} ${SY + 2} Z`} fill={skin} />
            <path d={`M ${cx + S - 4} ${SY - 4} Q ${cx + S - 14} ${SY + 22} ${cx + S - 8} ${chestY - 4} L ${cx + S + 2} ${chestY - 4} L ${cx + S} ${SY + 2} Z`} fill={skin} />
          </>
        )}
        {/* garis leher baju */}
        <path d={`M ${cx - 10} ${SY - 8} Q ${cx} ${SY + 4} ${cx + 10} ${SY - 8}`} stroke={outfitDark} strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* dada */}
        {p.chest > 0.25 && (
          <g stroke={outfitDark} strokeWidth={1.8} fill="none" opacity={Math.min(1, p.chest)} strokeLinecap="round">
            <path d={`M ${cx - 3} ${SY + 14} Q ${cx - S * 0.45} ${SY + 32} ${cx - S * 0.75} ${SY + 20}`} />
            <path d={`M ${cx + 3} ${SY + 14} Q ${cx + S * 0.45} ${SY + 32} ${cx + S * 0.75} ${SY + 20}`} />
          </g>
        )}
        {/* otot perut */}
        {p.def > 0.05 && (
          <g stroke={outfitDark} strokeWidth={1.5} opacity={p.def * 0.8} strokeLinecap="round">
            <line x1={cx} y1={SY + 36} x2={cx} y2={WY + 4} />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <line x1={cx - 11} y1={SY + 44 + i * 12} x2={cx - 3} y2={SY + 45 + i * 12} />
                <line x1={cx + 3} y1={SY + 45 + i * 12} x2={cx + 11} y2={SY + 44 + i * 12} />
              </g>
            ))}
          </g>
        )}
        {/* garis bawah perut buncit */}
        {p.belly > 0.3 && <path d={`M ${cx - W + 2} ${WY - 6} Q ${cx} ${WY + 6} ${cx + W - 2} ${WY - 6}`} stroke={outfitDark} strokeWidth={2} fill="none" opacity={p.belly} />}
        {/* sabuk juara */}
        {cos.has('belt') && (
          <g>
            <rect x={cx - W - 4} y={HY - 14} width={2 * W + 8} height={11} rx={3} fill="#fbbf24" />
            <rect x={cx - 11} y={HY - 18} width={22} height={18} rx={4} fill="#fde68a" stroke="#b45309" strokeWidth={1.5} />
            <circle cx={cx} cy={HY - 9} r={4} fill="#f59e0b" />
          </g>
        )}

        <Arm side={-1} />
        <Arm side={1} />

        {/* kepala */}
        <g>
          <ellipse cx={cx - 24} cy={headY + 2} rx={5} ry={7} fill={skinDark} />
          <ellipse cx={cx + 24} cy={headY + 2} rx={5} ry={7} fill={skinDark} />
          <ellipse cx={cx} cy={headY} rx={24} ry={26} fill={skin} />
          <path
            d={`M ${cx - 25} ${headY - 2} C ${cx - 28} ${headY - 30} ${cx - 8} ${headY - 34} ${cx + 4} ${headY - 30} C ${cx + 22} ${headY - 34} ${cx + 30} ${headY - 18} ${cx + 25} ${headY - 2} C ${cx + 20} ${headY - 14} ${cx + 10} ${headY - 18} ${cx + 2} ${headY - 16} C ${cx - 8} ${headY - 12} ${cx - 20} ${headY - 14} ${cx - 25} ${headY - 2} Z`}
            fill="#2b1b12"
          />
          {cos.has('headband') && (
            <g>
              <path d={`M ${cx - 25} ${headY - 8} Q ${cx} ${headY - 15} ${cx + 25} ${headY - 8} L ${cx + 25} ${headY - 1} Q ${cx} ${headY - 8} ${cx - 25} ${headY - 1} Z`} fill="#f472b6" />
              <path d={`M ${cx + 24} ${headY - 5} l 12 6 l -3 4 Z M ${cx + 24} ${headY - 4} l 9 12 l -4 2 Z`} fill="#f472b6" />
            </g>
          )}
          {face}
          {tired && <path d={`M ${cx + 21} ${headY - 16} c 4 6 5 9 2 11 c -3 2 -6 -1 -4 -5 Z`} fill="#22d3ee" opacity={0.85} />}
        </g>
      </motion.g>
    </motion.svg>
  );
}

function Face({ expression, y }: { expression: Expression; y: number }) {
  const cx = 100;
  const ey = y + 2;
  const brow = {
    unsure: [`M ${cx - 15} ${ey - 9} L ${cx - 4} ${ey - 13}`, `M ${cx + 15} ${ey - 9} L ${cx + 4} ${ey - 13}`],
    neutral: [`M ${cx - 15} ${ey - 11} L ${cx - 4} ${ey - 11}`, `M ${cx + 15} ${ey - 11} L ${cx + 4} ${ey - 11}`],
    confident: [`M ${cx - 15} ${ey - 12} L ${cx - 4} ${ey - 10}`, `M ${cx + 15} ${ey - 12} L ${cx + 4} ${ey - 10}`],
    proud: [`M ${cx - 15} ${ey - 12} Q ${cx - 10} ${ey - 15} ${cx - 4} ${ey - 12}`, `M ${cx + 15} ${ey - 12} Q ${cx + 10} ${ey - 15} ${cx + 4} ${ey - 12}`],
    fierce: [`M ${cx - 15} ${ey - 13} L ${cx - 4} ${ey - 8}`, `M ${cx + 15} ${ey - 13} L ${cx + 4} ${ey - 8}`],
    tired: [`M ${cx - 15} ${ey - 8} L ${cx - 4} ${ey - 11}`, `M ${cx + 15} ${ey - 8} L ${cx + 4} ${ey - 11}`],
  }[expression];
  const mouth = {
    unsure: <path d={`M ${cx - 6} ${y + 15} q 4 -2 7 0 q 3 2 6 -1`} stroke="#7a3b2a" strokeWidth={2.2} fill="none" strokeLinecap="round" />,
    neutral: <path d={`M ${cx - 6} ${y + 14} Q ${cx} ${y + 18} ${cx + 6} ${y + 14}`} stroke="#7a3b2a" strokeWidth={2.2} fill="none" strokeLinecap="round" />,
    confident: <path d={`M ${cx - 8} ${y + 13} Q ${cx} ${y + 20} ${cx + 8} ${y + 13}`} stroke="#7a3b2a" strokeWidth={2.4} fill="none" strokeLinecap="round" />,
    proud: (
      <g>
        <path d={`M ${cx - 9} ${y + 12} Q ${cx} ${y + 24} ${cx + 9} ${y + 12} Z`} fill="#7a3b2a" />
        <path d={`M ${cx - 7} ${y + 13} L ${cx + 7} ${y + 13} L ${cx + 6} ${y + 15.5} L ${cx - 6} ${y + 15.5} Z`} fill="#fff" />
      </g>
    ),
    fierce: (
      <g>
        <path d={`M ${cx - 10} ${y + 12} Q ${cx} ${y + 22} ${cx + 10} ${y + 12} Z`} fill="#7a3b2a" />
        <path d={`M ${cx - 9} ${y + 12.5} L ${cx + 9} ${y + 12.5} L ${cx + 8} ${y + 15} L ${cx - 8} ${y + 15} Z`} fill="#fff" />
      </g>
    ),
    tired: <path d={`M ${cx - 6} ${y + 16} Q ${cx} ${y + 13} ${cx + 6} ${y + 16}`} stroke="#7a3b2a" strokeWidth={2.2} fill="none" strokeLinecap="round" />,
  }[expression];
  const eyes =
    expression === 'tired' ? (
      <g stroke="#111" strokeWidth={2.4} strokeLinecap="round">
        <line x1={cx - 12} y1={ey} x2={cx - 5} y2={ey + 1} />
        <line x1={cx + 5} y1={ey + 1} x2={cx + 12} y2={ey} />
      </g>
    ) : (
      <g>
        <ellipse cx={cx - 9} cy={ey} rx={3.4} ry={expression === 'fierce' ? 3 : 4} fill="#111" />
        <ellipse cx={cx + 9} cy={ey} rx={3.4} ry={expression === 'fierce' ? 3 : 4} fill="#111" />
        <circle cx={cx - 8} cy={ey - 1.5} r={1.2} fill="#fff" />
        <circle cx={cx + 10} cy={ey - 1.5} r={1.2} fill="#fff" />
      </g>
    );
  return (
    <g>
      {eyes}
      <g stroke="#2b1b12" strokeWidth={2.6} strokeLinecap="round" fill="none">
        <path d={brow[0]} />
        <path d={brow[1]} />
      </g>
      <ellipse cx={cx - 15} cy={y + 9} rx={4} ry={2.4} fill="#f472b6" opacity={0.3} />
      <ellipse cx={cx + 15} cy={y + 9} rx={4} ry={2.4} fill="#f472b6" opacity={0.3} />
      {mouth}
    </g>
  );
}
