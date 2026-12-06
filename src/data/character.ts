// Parameter karakter per tahap. Karakter orisinal, digambar sebagai satu SVG berparameter.

export type Expression = 'unsure' | 'neutral' | 'confident' | 'proud' | 'fierce' | 'tired';

export interface CharParams {
  shoulder: number; // setengah lebar bahu
  chest: number; // 0–1, ukuran dada/otot
  arm: number; // tebal lengan
  leg: number; // tebal kaki
  waist: number; // setengah lebar pinggang
  belly: number; // 0–1, perut buncit
  posture: number; // bungkuk (px turun)
  def: number; // 0–1, garis otot perut
  aura: number; // 0–1
  expression: Expression;
}

const STAGE_4: CharParams = { shoulder: 44, chest: 0.8, arm: 12.5, leg: 13.5, waist: 22, belly: 0, posture: 0, def: 0.45, aura: 0, expression: 'proud' };
const STAGE_5: CharParams = { shoulder: 50, chest: 1, arm: 15, leg: 15.5, waist: 23, belly: 0, posture: 0, def: 0.9, aura: 1, expression: 'fierce' };

export const STAGE_PARAMS: Record<'kurus' | 'berisi', CharParams[]> = {
  kurus: [
    { shoulder: 29, chest: 0.1, arm: 7, leg: 9, waist: 20, belly: 0, posture: 6, def: 0, aura: 0, expression: 'unsure' },
    { shoulder: 33, chest: 0.3, arm: 8.5, leg: 10, waist: 20, belly: 0, posture: 1, def: 0, aura: 0, expression: 'neutral' },
    { shoulder: 38, chest: 0.55, arm: 10.5, leg: 11.5, waist: 21, belly: 0, posture: 0, def: 0.15, aura: 0, expression: 'confident' },
    STAGE_4,
    STAGE_5,
  ],
  berisi: [
    { shoulder: 37, chest: 0.25, arm: 11, leg: 14, waist: 34, belly: 1, posture: 5, def: 0, aura: 0, expression: 'unsure' },
    { shoulder: 37, chest: 0.3, arm: 10.5, leg: 13, waist: 29, belly: 0.55, posture: 1, def: 0, aura: 0, expression: 'neutral' },
    { shoulder: 39, chest: 0.5, arm: 11, leg: 13, waist: 24, belly: 0.2, posture: 0, def: 0.1, aura: 0, expression: 'confident' },
    STAGE_4,
    STAGE_5,
  ],
};

export const SKIN_COLORS = ['#f5d0a9', '#e0ac69', '#c68642', '#8d5524', '#5c3a21'];
export const OUTFIT_COLORS = ['#22d3ee', '#a3e635', '#f472b6', '#fbbf24', '#a78bfa', '#f87171'];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function mixParams(a: CharParams, b: CharParams, t: number): CharParams {
  return {
    shoulder: lerp(a.shoulder, b.shoulder, t),
    chest: lerp(a.chest, b.chest, t),
    arm: lerp(a.arm, b.arm, t),
    leg: lerp(a.leg, b.leg, t),
    waist: lerp(a.waist, b.waist, t),
    belly: lerp(a.belly, b.belly, t),
    posture: lerp(a.posture, b.posture, t),
    def: lerp(a.def, b.def, t),
    aura: lerp(a.aura, b.aura, t),
    expression: t < 0.5 ? a.expression : b.expression,
  };
}

export const paramsFor = (bodyType: 'kurus' | 'berisi', stage: number): CharParams =>
  STAGE_PARAMS[bodyType][Math.max(1, Math.min(5, stage)) - 1];
