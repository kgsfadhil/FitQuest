// Mesin stick figure untuk animasi contoh gerakan.
// Koordinat SVG (y ke bawah), viewBox 0 0 200 140, lantai di y = 128, figur menghadap kanan (+x).
// Pose ditulis lewat posisi pinggul, sudut badan, dan target tangan/kaki; siku & lutut dihitung dengan IK 2 ruas.

export type Pt = [number, number];

export interface Pose {
  hip: Pt;
  /** Sudut badan dari pinggul ke leher: 0 = tegak, 90 = condong penuh ke depan (+x), -90 = rebah ke belakang. */
  tor: number;
  hn: Pt; // tangan dekat
  hf: Pt; // tangan jauh
  fn: Pt; // kaki dekat
  ff: Pt; // kaki jauh
  /** Arah telapak kaki (derajat, 0 = ke depan, positif = ujung kaki ke bawah). */
  toe?: number;
  toeF?: number;
  /** Arah tekuk siku / lutut (+1 / -1) untuk sisi dekat. */
  eb?: number;
  kb?: number;
}

export type Prop =
  | ['line', number, number, number, number]
  | ['rect', number, number, number, number]
  | ['circle', number, number, number]
  | ['db', 'n' | 'f' | 'b' | 'hip' | 'foot']
  | ['plate', 'hands' | 'back' | 'hip']
  | ['cable', 'n' | 'f' | 'b', number, number]
  | ['bandFeet']
  | ['bandHands']
  | ['grip', 'n' | 'f' | 'b']
  | ['platform']
  | ['roller']
  | ['towel']
  | ['seat'];

export interface Anim {
  view?: 'side' | 'front';
  poses: Pose[];
  /** true = berputar 0→1→…→0 (misal pedal); false = bolak-balik. */
  loop?: boolean;
  period?: number; // detik per siklus
  props?: Prop[];
  ground?: boolean;
  /** Ruang ekstra di atas viewBox (untuk gerakan yang tinggi). */
  top?: number;
}

export const GROUND = 128;
export const L = { torso: 40, shoulder: 36, ua: 22, fa: 21, th: 28, sh: 28, head: 8, foot: 7 };

const rad = (d: number) => (d * Math.PI) / 180;
const torU = (tor: number): Pt => [Math.sin(rad(tor)), -Math.cos(rad(tor))];

export const shoulderOf = (hip: Pt, tor: number): Pt => {
  const u = torU(tor);
  return [hip[0] + L.shoulder * u[0], hip[1] + L.shoulder * u[1]];
};

/** Titik relatif terhadap bahu (untuk menulis posisi tangan). */
export const atS = (hip: Pt, tor: number, dx: number, dy: number): Pt => {
  const s = shoulderOf(hip, tor);
  return [s[0] + dx, s[1] + dy];
};

/** IK 2 ruas: kembalikan [sendi tengah, ujung]. */
export function ik(root: Pt, target: Pt, a: number, b: number, sign: number): [Pt, Pt] {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const d = Math.max(1e-3, Math.min(Math.hypot(dx, dy), a + b - 1e-3));
  const th = Math.atan2(dy, dx);
  const ca = (a * a + d * d - b * b) / (2 * a * d);
  const al = Math.acos(Math.max(-1, Math.min(1, ca)));
  const j: Pt = [root[0] + a * Math.cos(th + sign * al), root[1] + a * Math.sin(th + sign * al)];
  const t2 = Math.atan2(target[1] - j[1], target[0] - j[0]);
  return [j, [j[0] + b * Math.cos(t2), j[1] + b * Math.sin(t2)]];
}

export interface Skeleton {
  head: Pt;
  neck: Pt;
  hip: Pt;
  shN: Pt;
  shF: Pt;
  hipN: Pt;
  hipF: Pt;
  elbowN: Pt;
  handN: Pt;
  elbowF: Pt;
  handF: Pt;
  kneeN: Pt;
  ankleN: Pt;
  toeN: Pt;
  kneeF: Pt;
  ankleF: Pt;
  toeF: Pt;
  tor: number;
}

export function solve(p: Pose, view: 'side' | 'front' = 'side'): Skeleton {
  const u = torU(p.tor);
  const perp: Pt = [Math.cos(rad(p.tor)), Math.sin(rad(p.tor))];
  const front = view === 'front';
  const sw = front ? 11 : 0;
  const hw = front ? 6 : 0;
  const shC = shoulderOf(p.hip, p.tor);
  const neck: Pt = [p.hip[0] + L.torso * u[0], p.hip[1] + L.torso * u[1]];
  const head: Pt = [neck[0] + 10 * u[0], neck[1] + 10 * u[1]];
  const shN: Pt = [shC[0] + sw * perp[0], shC[1] + sw * perp[1]];
  const shF: Pt = [shC[0] - sw * perp[0], shC[1] - sw * perp[1]];
  const hipN: Pt = [p.hip[0] + hw * perp[0], p.hip[1] + hw * perp[1]];
  const hipF: Pt = [p.hip[0] - hw * perp[0], p.hip[1] - hw * perp[1]];
  const eb = p.eb ?? 1;
  const kb = p.kb ?? -1;
  const [elbowN, handN] = ik(shN, p.hn, L.ua, L.fa, eb);
  const [elbowF, handF] = ik(shF, p.hf, L.ua, L.fa, front ? -eb : eb);
  const [kneeN, ankleN] = ik(hipN, p.fn, L.th, L.sh, kb);
  const [kneeF, ankleF] = ik(hipF, p.ff, L.th, L.sh, front ? -kb : kb);
  const toeDir = (deg: number): Pt => [Math.cos(rad(deg)), Math.sin(rad(deg))];
  const tn = toeDir(p.toe ?? (front ? 20 : 0));
  const tf = toeDir(p.toeF ?? (front ? 160 : p.toe ?? 0));
  return {
    head,
    neck,
    hip: p.hip,
    shN,
    shF,
    hipN,
    hipF,
    elbowN,
    handN,
    elbowF,
    handF,
    kneeN,
    ankleN,
    toeN: [ankleN[0] + L.foot * tn[0], ankleN[1] + L.foot * tn[1]],
    kneeF,
    ankleF,
    toeF: [ankleF[0] + L.foot * tf[0], ankleF[1] + L.foot * tf[1]],
    tor: p.tor,
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  return {
    hip: lerpPt(a.hip, b.hip, t),
    tor: lerp(a.tor, b.tor, t),
    hn: lerpPt(a.hn, b.hn, t),
    hf: lerpPt(a.hf, b.hf, t),
    fn: lerpPt(a.fn, b.fn, t),
    ff: lerpPt(a.ff, b.ff, t),
    toe: a.toe != null || b.toe != null ? lerp(a.toe ?? 0, b.toe ?? 0, t) : undefined,
    toeF: a.toeF != null || b.toeF != null ? lerp(a.toeF ?? a.toe ?? 0, b.toeF ?? b.toe ?? 0, t) : undefined,
    eb: a.eb,
    kb: a.kb,
  };
}

const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;

/** Pose pada waktu `sec`. */
export function poseAt(anim: Anim, sec: number): Pose {
  const P = anim.poses;
  if (P.length === 1) return P[0];
  const period = anim.period ?? 2.6;
  const ph = (((sec / period) % 1) + 1) % 1;
  if (anim.loop) {
    const x = ph * P.length;
    const i = Math.floor(x);
    return lerpPose(P[i], P[(i + 1) % P.length], x - i);
  }
  // bolak-balik 0→…→n-1→…→0
  const seq = [...P.keys(), ...[...P.keys()].slice(1, -1).reverse()];
  const x = ph * seq.length;
  const i = Math.floor(x);
  return lerpPose(P[seq[i]], P[seq[(i + 1) % seq.length]], ease(x - i));
}
