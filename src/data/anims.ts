// Animasi contoh gerakan (stick figure). Lihat src/lib/figure.ts untuk sistem koordinat.
import { atS, GROUND as G, type Anim, type Pose, type Pt, type Prop } from '../lib/figure';

const P = (hip: Pt, tor: number, hn: Pt, hf: Pt, fn: Pt, ff: Pt, extra: Partial<Pose> = {}): Pose => ({ hip, tor, hn, hf, fn, ff, ...extra });
const both = (p: Pt): [Pt, Pt] => [p, [p[0] - 2, p[1]]];
const down = (hip: Pt, tor: number): [Pt, Pt] => [atS(hip, tor, 3, 41), atS(hip, tor, -1, 41)];

const STAND: Pt = [100, 72];
const FN: Pt = [103, G];
const FF: Pt = [97, G];

// ---------- Peralatan statis ----------
const benchFlat: Prop[] = [['rect', 34, 100, 84, 5], ['line', 44, 105, 44, G], ['line', 108, 105, 108, G]];
const seat = (x: number, y: number, w = 34): Prop[] => [['rect', x, y, w, 5], ['line', x + w / 2, y + 5, x + w / 2, G]];
const rail = (x: number): Prop => ['line', x, 4, x, G];

// ---------- Kaki ----------
const squatA = STAND;
const squatB: Pt = [84, 98];
const squat_bw: Anim = { poses: [P(squatA, 0, [140, 40], [138, 42], FN, FF), P(squatB, 35, [142, 68], [140, 70], FN, FF)] };
const squat_goblet: Anim = {
  poses: [P(squatA, 0, ...both(atS(squatA, 0, 12, 12)), FN, FF), P(squatB, 35, ...both(atS(squatB, 35, 10, 12)), FN, FF)],
  props: [['db', 'n']],
};
const squat_bar: Anim = {
  poses: [P(squatA, 0, ...both(atS(squatA, 0, -6, -2)), FN, FF), P(squatB, 35, ...both(atS(squatB, 35, -6, -2)), FN, FF)],
  props: [['plate', 'back']],
};
const squat_smith: Anim = { ...squat_bar, props: [rail(97), ['plate', 'back']] };
const hackB: Pt = [86, 96];
const hack_squat: Anim = {
  poses: [P(STAND, 12, ...both(atS(STAND, 12, -6, -2)), FN, FF), P(hackB, 22, ...both(atS(hackB, 22, -6, -2)), FN, FF)],
  props: [['line', 62, G, 102, 6], ['plate', 'back']],
};

const lpHip: Pt = [78, 100];
const legPressProps: Prop[] = [['line', 82, 106, 46, 72], ['line', 60, 108, 96, 108], ['line', 76, 108, 76, G]];
const leg_press: Anim = {
  poses: [P(lpHip, -45, [86, 102], [84, 102], [108, 80], [106, 81]), P(lpHip, -45, [86, 102], [84, 102], [120, 64], [118, 65])],
  props: [...legPressProps, ['platform']],
};
const calf_press: Anim = {
  poses: [
    P(lpHip, -45, [86, 102], [84, 102], [120, 64], [118, 65], { toe: -130 }),
    P(lpHip, -45, [86, 102], [84, 102], [120, 64], [118, 65], { toe: -95 }),
  ],
  props: [...legPressProps],
  period: 1.8,
};

const calfB: Pt = [100, 66];
const calf_raise: Anim = {
  poses: [P(STAND, 0, ...down(STAND, 0), FN, FF, { toe: 0 }), P(calfB, 0, ...down(calfB, 0), [103, 122], [97, 122], { toe: 40 })],
  props: [['db', 'b']],
  period: 1.8,
};
const calf_single: Anim = {
  poses: [P(STAND, 0, ...down(STAND, 0), FN, [84, 108], { toe: 0, toeF: 0 }), P(calfB, 0, ...down(calfB, 0), [103, 122], [84, 102], { toe: 40, toeF: 0 })],
  props: [['db', 'n']],
  period: 1.8,
};
const calf_seated: Anim = {
  poses: [P([86, 100], 0, [110, 96], [108, 96], [114, G], [112, G], { toe: 0 }), P([86, 100], 0, [110, 92], [108, 92], [114, 122], [112, 122], { toe: 40 })],
  props: [['rect', 66, 100, 32, 6], ['line', 82, 106, 82, G], ['plate', 'hands']],
  period: 1.8,
};

const bulgA: Pt = [92, 73];
const bulgB: Pt = [80, 94];
const bulgarian: Anim = {
  poses: [P(bulgA, 5, ...down(bulgA, 5), [98, G], [54, 103], { toeF: 180 }), P(bulgB, 12, ...down(bulgB, 12), [98, G], [54, 103], { toeF: 180 })],
  props: [['rect', 34, 104, 30, 24], ['db', 'b']],
};
const lungeB: Pt = [96, 98];
const lunge: Anim = {
  poses: [P(STAND, 0, ...down(STAND, 0), FN, FF), P(lungeB, 0, ...down(lungeB, 0), [124, G], [66, G], { toeF: 60 })],
  props: [['db', 'b']],
};
const stepA: Pt = [96, 76];
const stepB: Pt = [118, 46];
const step_up: Anim = {
  poses: [P(stepA, 8, ...down(stepA, 8), [124, 100], [94, G]), P(stepB, 4, ...down(stepB, 4), [124, 100], [116, 100])],
  props: [['rect', 108, 100, 44, 28], ['db', 'b']],
  top: 14,
};

const rdlB: Pt = [86, 76];
const rdlPoses = (ffB: Pt, toeF?: number): Pose[] => [
  P(STAND, 0, ...down(STAND, 0), FN, FF),
  P(rdlB, 72, ...both(atS(rdlB, 72, 2, 40)), [102, G], ffB, toeF != null ? { toeF } : {}),
];
const rdl_db: Anim = { poses: rdlPoses([98, G]), props: [['db', 'b']] };
const rdl_bar: Anim = { poses: rdlPoses([98, G]), props: [['plate', 'hands']] };
const rdl_single: Anim = { poses: [P(STAND, 0, ...down(STAND, 0), FN, FF), P(rdlB, 75, ...both(atS(rdlB, 75, 2, 40)), [102, G], [36, 68], { toeF: 90 })], props: [['db', 'n']] };
const beHip: Pt = [94, 82];
const back_ext: Anim = {
  poses: [P(beHip, 150, ...both(atS(beHip, 150, 4, 6)), [54, 104], [52, 105], { toe: -60 }), P(beHip, 62, ...both(atS(beHip, 62, 4, 6)), [54, 104], [52, 105], { toe: -60 })],
  props: [['line', 82, 90, 104, 80], ['line', 94, 86, 84, G], ['circle', 50, 108, 4]],
};

const htA: Pt = [80, 114];
const htB: Pt = [84, 92];
const hip_thrust: Anim = {
  poses: [P(htA, -62, [86, 110], [84, 110], [112, G], [108, G]), P(htB, -92, [88, 88], [86, 88], [112, G], [108, G])],
  props: [['rect', 30, 96, 32, 32], ['plate', 'hip']],
};
const gbA: Pt = [80, 124];
const gbB: Pt = [84, 106];
const glute_bridge: Anim = {
  poses: [P(gbA, -87, [62, 127], [60, 127], [112, G], [108, G], { eb: -1 }), P(gbB, -108, [62, 127], [60, 127], [112, G], [108, G], { eb: -1 })],
  props: [['db', 'hip']],
};
const sl_bridge: Anim = {
  poses: [P(gbA, -87, [62, 127], [60, 127], [134, 112], [110, G], { eb: -1 }), P(gbB, -108, [62, 127], [60, 127], [138, 90], [110, G], { eb: -1 })],
};
const pull_through: Anim = {
  poses: [P([92, 74], 70, [100, 110], [98, 110], [106, G], [100, G]), P(STAND, 0, [104, 82], [102, 82], [106, G], [100, G])],
  props: [['circle', 36, 122, 3], ['cable', 'b', 36, 122]],
};
const lcHip: Pt = [82, 92];
const legCurlPoses = [P(lcHip, 90, [130, 98], [128, 98], [28, 94], [26, 94], { toe: 90 }), P(lcHip, 90, [130, 98], [128, 98], [58, 64], [56, 64], { toe: 90 })];
const leg_curl: Anim = { poses: legCurlPoses, props: [['rect', 30, 96, 104, 5], ['line', 50, 101, 50, G], ['line', 120, 101, 120, G], ['roller']] };
const leg_curl_db: Anim = { poses: legCurlPoses, props: [['rect', 30, 96, 104, 5], ['line', 50, 101, 50, G], ['line', 120, 101, 120, G], ['db', 'foot']] };
const sliding_curl: Anim = {
  poses: [P([80, 120], -88, [62, 127], [60, 127], [134, 124], [132, 124], { toe: -60, eb: -1 }), P([88, 104], -112, [62, 127], [60, 127], [112, 126], [110, 126], { toe: -30, eb: -1 })],
  props: [['towel']],
};

// ---------- Tarik ----------
const lpdHip: Pt = [90, 104];
const lat_pulldown: Anim = {
  poses: [
    P(lpdHip, -8, ...both(atS(lpdHip, -8, 10, -40)), [124, G], [120, G]),
    P(lpdHip, -8, ...both(atS(lpdHip, -8, 16, 10)), [124, G], [120, G]),
  ],
  props: [...seat(72, 104, 36), ['rect', 106, 92, 14, 5], ['line', 88, 2, 124, 2], ['cable', 'b', 106, 2]],
};
const pullup: Anim = {
  poses: [P([100, 87], 0, [104, 8], [96, 8], [88, 134], [86, 134]), P([100, 62], 0, [104, 8], [96, 8], [88, 110], [86, 110])],
  props: [['line', 72, 8, 128, 8]],
  ground: false,
};
const pullup_neg: Anim = { ...pullup, period: 4 };
const inverted_row: Anim = {
  poses: [
    P([95.3, 117.2], 81, [130, 74], [130, 74], [40, 126], [40, 126], { toe: -70 }),
    P([89.4, 99.6], 62, [130, 74], [130, 74], [40, 126], [40, 126], { toe: -70 }),
  ],
  props: [['line', 130, 74, 130, G], ['circle', 130, 74, 3]],
};
const lyingHip: Pt = [100, 96];
const pullover: Anim = {
  poses: [P(lyingHip, -90, [28, 102], [28, 102], [126, G], [122, G]), P(lyingHip, -90, [66, 54], [66, 54], [126, G], [122, G])],
  props: [...benchFlat, ['db', 'n']],
};
const crHip: Pt = [80, 110];
const cable_row: Anim = {
  poses: [P(crHip, 18, [128, 90], [126, 90], [128, 112], [126, 112]), P(crHip, -6, ...both(atS(crHip, -6, 14, 22)), [128, 112], [126, 112])],
  props: [['rect', 58, 110, 44, 5], ['line', 134, 100, 134, 122], ['rect', 150, 60, 8, 68], ['cable', 'b', 150, 96], ['grip', 'b']],
};
const dbRowHip: Pt = [78, 74];
const db_row: Anim = {
  poses: [P(dbRowHip, 70, [113, 102], [128, 98], [90, G], [72, G]), P(dbRowHip, 70, [98, 72], [128, 98], [90, G], [72, G])],
  props: [['rect', 116, 98, 40, 5], ['line', 150, 103, 150, G], ['db', 'n']],
};
const bbRowHip: Pt = [84, 74];
const bb_row: Anim = {
  poses: [P(bbRowHip, 58, ...both(atS(bbRowHip, 58, 2, 40)), [100, G], [97, G]), P(bbRowHip, 58, ...both(atS(bbRowHip, 58, -10, 16)), [100, G], [97, G])],
  props: [['plate', 'hands']],
};
const mrHip: Pt = [82, 104];
const machine_row: Anim = {
  poses: [P(mrHip, 18, [134, 80], [132, 80], [118, G], [114, G]), P(mrHip, 18, [98, 84], [96, 84], [118, G], [114, G])],
  props: [...seat(64, 104), ['rect', 106, 62, 6, 28], ['line', 140, 60, 140, G], ['grip', 'b']],
};

// ---------- Dorong ----------
const bench = (props: Prop[]): Anim => ({
  poses: [P(lyingHip, -90, [66, 54], [64, 54], [126, G], [122, G]), P(lyingHip, -90, [70, 86], [68, 86], [126, G], [122, G])],
  props: [...benchFlat, ...props],
});
const bench_db = bench([['db', 'n']]);
const bench_bar = bench([['plate', 'hands']]);
const bench_smith = bench([rail(68), ['plate', 'hands']]);
const incHip: Pt = [100, 98];
const incline = (props: Prop[]): Anim => ({
  poses: [P(incHip, -60, [72, 38], [70, 38], [128, G], [124, G]), P(incHip, -60, [78, 70], [76, 70], [128, G], [124, G])],
  props: [['line', 100, 103, 56, 78], ['line', 94, 104, 120, 104], ['line', 104, 104, 104, G], ...props],
});
const incline_db = incline([['db', 'n']]);
const incline_bar = incline([['plate', 'hands']]);
const incline_machine = incline([['grip', 'b']]);
const cpHip: Pt = [82, 104];
const chest_press: Anim = {
  poses: [P(cpHip, -10, ...both(atS(cpHip, -10, 12, 6)), [118, G], [114, G]), P(cpHip, -10, ...both(atS(cpHip, -10, 44, 4)), [118, G], [114, G])],
  props: [['line', 74, 108, 66, 62], ...seat(68, 104, 30), ['grip', 'b']],
};
const pushup: Anim = {
  poses: [
    P([91, 103], 65.6, [128, G], [126, G], [40, 126], [40, 126], { toe: -70 }),
    P([95, 116.6], 80.3, [128, G], [126, G], [40, 126], [40, 126], { toe: -70 }),
  ],
};
const pushup_fe: Anim = {
  poses: [
    P([89.4, 91.8], 81.5, [128, G], [126, G], [34, 100], [34, 100], { toe: -70 }),
    P([89.7, 105.9], 96, [128, G], [126, G], [34, 100], [34, 100], { toe: -70 }),
  ],
  props: [['rect', 12, 100, 34, 28]],
};
const pike: Anim = {
  poses: [P([95, 72], 129, [128, G], [126, G], [62, 126], [60, 126], { toe: -60 }), P([97, 80], 139, [128, G], [126, G], [62, 126], [60, 126], { toe: -60 })],
};
const spHip: Pt = [92, 104];
const shoulderSeated = (props: Prop[]): Anim => ({
  poses: [P(spHip, -4, ...both(atS(spHip, -4, 6, -4)), [124, G], [120, G]), P(spHip, -4, ...both(atS(spHip, -4, 4, -42)), [124, G], [120, G])],
  props: [...seat(74, 104), ['line', 84, 108, 80, 58], ...props],
});
const shoulder_db = shoulderSeated([['db', 'n']]);
const shoulder_machine = shoulderSeated([['grip', 'b']]);
const ohp: Anim = {
  poses: [P(STAND, 0, ...both(atS(STAND, 0, 8, -2)), FN, FF), P(STAND, 0, ...both(atS(STAND, 0, 4, -40)), FN, FF)],
  props: [['plate', 'hands']],
  top: 18,
};

// ---------- Lengan & bahu ----------
const FRONT_FEET: [Pt, Pt] = [[108, G], [92, G]];
const lateral = (props: Prop[], oneArm = false): Anim => ({
  view: 'front',
  poses: [P(STAND, 0, [114, 78], [86, 78], ...FRONT_FEET), P(STAND, 0, [148, 38], oneArm ? [86, 78] : [52, 38], ...FRONT_FEET)],
  props,
});
const lateral_db = lateral([['db', 'b']]);
const lateral_cable = lateral([['circle', 64, 124, 3], ['cable', 'n', 64, 124]], true);
const lateral_machine = lateral([['grip', 'b']]);
const lateral_band = lateral([['bandFeet']]);
const pdHip = STAND;
const pushdown: Anim = {
  poses: [P(pdHip, 8, ...both(atS(pdHip, 8, 14, 10)), FN, FF), P(pdHip, 8, ...both(atS(pdHip, 8, 6, 40)), FN, FF)],
  props: [['line', 110, 2, 132, 2], ['cable', 'b', 120, 2], ['grip', 'b']],
};
const oeHip: Pt = [92, 104];
const overhead_ext: Anim = {
  poses: [P(oeHip, 0, ...both(atS(oeHip, 0, -12, -14)), [124, G], [120, G]), P(oeHip, 0, ...both(atS(oeHip, 0, 2, -42)), [124, G], [120, G])],
  props: [...seat(74, 104), ['db', 'n']],
};
const skull: Anim = {
  poses: [P(lyingHip, -90, [66, 54], [64, 54], [126, G], [122, G]), P(lyingHip, -90, [52, 74], [50, 74], [126, G], [122, G])],
  props: [...benchFlat, ['db', 'n']],
};
const bench_dip: Anim = {
  poses: [P([86, 88], 0, [80, 96], [78, 96], [140, 124], [138, 124], { toe: -80 }), P([86, 110], 0, [80, 96], [78, 96], [140, 124], [138, 124], { toe: -80 })],
  props: [['rect', 56, 96, 44, 32]],
};
const curl = (props: Prop[]): Anim => ({
  poses: [P(STAND, 0, ...down(STAND, 0), FN, FF), P(STAND, 0, atS(STAND, 0, 12, 6), atS(STAND, 0, 8, 6), FN, FF)],
  props,
  period: 2.2,
});
const curl_db = curl([['db', 'b']]);
const curl_bar = curl([['plate', 'hands']]);
const curl_cable = curl([['circle', 132, 124, 3], ['cable', 'b', 132, 124], ['grip', 'b']]);
const face_pull: Anim = {
  poses: [P(STAND, -4, [140, 30], [138, 30], FN, FF, { eb: -1 }), P(STAND, -4, [114, 26], [112, 26], FN, FF, { eb: -1 })],
  props: [['rect', 164, 8, 8, 120], ['cable', 'b', 166, 28], ['grip', 'b']],
};
const pullApart = (props: Prop[]): Anim => ({
  view: 'front',
  poses: [P(STAND, 0, [104, 46], [96, 46], ...FRONT_FEET, { eb: -1 }), P(STAND, 0, [148, 40], [52, 40], ...FRONT_FEET, { eb: -1 })],
  props,
});
const reverse_fly = pullApart([['db', 'b']]);
const pec_deck = pullApart([['grip', 'b']]);
const band_pull_apart = pullApart([['bandHands']]);

// ---------- Bawa beban & jalan ----------
const walkPoses = (hipY = 73, swing = true): Pose[] => {
  const h: Pt = [100, hipY];
  const hn = swing ? atS(h, 0, -10, 39) : atS(h, 0, 3, 41);
  const hf = swing ? atS(h, 0, 12, 39) : atS(h, 0, -1, 41);
  return [P(h, 0, hn, hf, [116, G], [86, G], { toeF: 30 }), P(h, 0, hf, hn, [86, G], [116, G], { toe: 30, toeF: 0 })];
};
const walk: Anim = { poses: walkPoses(), period: 1.2 };
const farmer: Anim = { poses: walkPoses(73, false), period: 1.2, props: [['db', 'b']] };
const suitcase: Anim = { poses: walkPoses(73, false), period: 1.2, props: [['db', 'n']] };
const farmer_hold: Anim = {
  poses: [P(STAND, 0, ...down(STAND, 0), FN, FF), P([100, 73], 0, ...down([100, 73], 0), FN, FF)],
  props: [['db', 'b']],
  period: 3,
};

// ---------- Core ----------
const plank: Anim = {
  poses: [P([82, 108], 71.6, [138, 126], [136, 126], [28, 126], [28, 126], { toe: -70 }), P([82, 106], 70, [138, 126], [136, 126], [28, 126], [28, 126], { toe: -70 })],
  period: 3,
};
const knee_plank: Anim = {
  poses: [P([84, 112], 58, [136, 126], [134, 126], [44, 104], [44, 104]), P([84, 110], 56, [136, 126], [134, 126], [44, 104], [44, 104])],
  period: 3,
};
const hollow: Anim = {
  poses: [P([100, 118], -80, [26, 106], [26, 106], [154, 108], [154, 108]), P([100, 118], -76, [26, 102], [26, 102], [154, 103], [154, 103])],
  period: 2.4,
};
const side_plank: Anim = {
  view: 'front',
  poses: [P([100, 104], -68, [98, 98], [60, 126], [152, 120], [152, 126]), P([100, 96], -72, [98, 90], [60, 126], [152, 118], [152, 125])],
  period: 3,
};
const side_plank_knee: Anim = {
  view: 'front',
  poses: [P([100, 108], -62, [98, 102], [64, 126], [132, 126], [132, 127]), P([100, 102], -66, [98, 96], [64, 126], [132, 125], [132, 127])],
  period: 3,
};
const pallof: Anim = {
  poses: [P(STAND, 0, ...both(atS(STAND, 0, 10, 12)), FN, FF), P(STAND, 0, ...both(atS(STAND, 0, 40, 10)), FN, FF)],
  props: [['rect', 22, 8, 8, 120], ['cable', 'b', 30, 48], ['grip', 'b']],
};
const dbHip: Pt = [112, 120];
const dead_bug: Anim = {
  poses: [P(dbHip, -90, [76, 80], [76, 80], [140, 92], [140, 92]), P(dbHip, -90, [36, 114], [76, 80], [140, 92], [166, 116])],
};
const bdHip: Pt = [90, 100];
const bird_dog: Anim = {
  poses: [P(bdHip, 90, [128, G], [126, G], [62, 124], [60, 124], { toe: 180 }), P(bdHip, 90, [166, 96], [126, G], [62, 124], [36, 98], { toe: 180, toeF: 180 })],
};
const leg_raise: Anim = {
  poses: [P([110, 122], -88, [80, 126], [78, 126], [164, 120], [164, 120], { eb: -1 }), P([110, 122], -88, [80, 126], [78, 126], [114, 66], [114, 66], { toe: -90, eb: -1 })],
};

// ---------- Cardio ----------
const deckY = (x: number) => G - (x - 44) * 0.109;
const tmHip: Pt = [104, 70];
const treadmill: Anim = {
  poses: [
    P(tmHip, 4, atS(tmHip, 4, -10, 38), atS(tmHip, 4, 12, 38), [120, deckY(120)], [88, deckY(88)], { toe: -6 }),
    P(tmHip, 4, atS(tmHip, 4, 12, 38), atS(tmHip, 4, -10, 38), [88, deckY(88)], [120, deckY(120)], { toe: -6 }),
  ],
  period: 1.3,
  ground: false,
  props: [['line', 44, G, 172, G - 128 * 0.109], ['line', 160, 116, 166, 64], ['line', 150, 64, 172, 64]],
};
const circlePoses = (base: (fn: Pt, ff: Pt) => Pose, c: Pt, rx: number, ry: number, n = 12): Pose[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return base([c[0] + rx * Math.cos(a), c[1] + ry * Math.sin(a)], [c[0] - rx * Math.cos(a), c[1] - ry * Math.sin(a)]);
  });
const bikeHip: Pt = [92, 78];
const bike: Anim = {
  loop: true,
  period: 1.1,
  poses: circlePoses((fn, ff) => P(bikeHip, 22, [134, 62], [132, 62], fn, ff), [112, 110], 11, 11),
  props: [['line', 84, 82, 98, 82], ['line', 92, 82, 112, 110], ['line', 112, 110, 134, 62], ['line', 128, 60, 140, 62], ['circle', 112, 110, 14], ['line', 96, G, 136, G]],
};
const ellHip: Pt = [100, 64];
const elliptical: Anim = {
  loop: true,
  period: 1.4,
  poses: circlePoses((fn, ff) => P(ellHip, 4, [128, 66], [124, 68], fn, ff, { toe: 0 }), [104, 116], 16, 6),
  props: [['line', 60, G, 160, G], ['line', 132, 64, 140, G], ['line', 70, 126, 150, 126]],
};
const stair: Anim = {
  poses: [P([100, 66], 6, [126, 70], [124, 70], [114, 104], [100, 124]), P([100, 66], 6, [126, 70], [124, 70], [100, 124], [114, 104])],
  period: 1.4,
  props: [['line', 88, 124, 112, 124], ['line', 104, 104, 126, 104], ['line', 132, 60, 136, G]],
};
const rowCatch: Pt = [84, 112];
const rowFinish: Pt = [62, 112];
const rowing: Anim = {
  poses: [P(rowCatch, 22, [128, 96], [126, 96], [124, 112], [122, 112]), P(rowFinish, -22, ...both(atS(rowFinish, -22, 14, 18)), [124, 112], [122, 112])],
  period: 2.2,
  ground: false,
  props: [['line', 24, 122, 176, 122], ['circle', 160, 104, 10], ['line', 126, 104, 130, 120], ['seat'], ['cable', 'b', 152, 104]],
};
const jack: Anim = {
  view: 'front',
  period: 1,
  top: 6,
  poses: [P(STAND, 0, [114, 78], [86, 78], [106, G], [94, G]), P([100, 70], 0, [124, 8], [76, 8], [126, 126], [74, 126])],
};

export const ANIMS = {
  squat_bw, squat_goblet, squat_bar, squat_smith, hack_squat, leg_press, calf_press, calf_raise, calf_single, calf_seated,
  bulgarian, lunge, step_up, rdl_db, rdl_bar, rdl_single, back_ext, hip_thrust, glute_bridge, sl_bridge, pull_through,
  leg_curl, leg_curl_db, sliding_curl, lat_pulldown, pullup, pullup_neg, inverted_row, pullover, cable_row, db_row, bb_row,
  machine_row, bench_db, bench_bar, bench_smith, incline_db, incline_bar, incline_machine, chest_press, pushup, pushup_fe,
  pike, shoulder_db, shoulder_machine, ohp, lateral_db, lateral_cable, lateral_machine, lateral_band, pushdown,
  overhead_ext, skull, bench_dip, curl_db, curl_bar, curl_cable, face_pull, reverse_fly, pec_deck, band_pull_apart, walk,
  farmer, suitcase, farmer_hold, plank, knee_plank, hollow, side_plank, side_plank_knee, pallof, dead_bug, bird_dog,
  leg_raise, treadmill, bike, elliptical, stair, rowing, jack,
} satisfies Record<string, Anim>;

export type AnimId = keyof typeof ANIMS;

/** Nama gerakan (program + alternatif) → animasi. */
export const EXERCISE_ANIM: Record<string, AnimId> = {
  // Program
  'Goblet Squat / Leg Press': 'squat_goblet',
  'Lat Pulldown': 'lat_pulldown',
  'Dumbbell Bench Press': 'bench_db',
  'Romanian Deadlift (dumbbell)': 'rdl_db',
  'Seated Cable Row': 'cable_row',
  Plank: 'plank',
  'Leg Press': 'leg_press',
  'Incline Dumbbell Press': 'incline_db',
  'One-arm Dumbbell Row': 'db_row',
  'Walking Lunges': 'lunge',
  'Dumbbell Shoulder Press (duduk)': 'shoulder_db',
  'Dead Bug': 'dead_bug',
  'Bench Press (barbell / dumbbell)': 'bench_bar',
  'Seated Dumbbell Shoulder Press': 'shoulder_db',
  'Lateral Raise': 'lateral_db',
  'Triceps Pushdown': 'pushdown',
  'Dumbbell Biceps Curl': 'curl_db',
  'Squat (barbell / goblet)': 'squat_bar',
  'Romanian Deadlift': 'rdl_bar',
  'Leg Curl (mesin)': 'leg_curl',
  'Calf Raise': 'calf_raise',
  'Assisted Pull-up / Lat Pulldown': 'pullup',
  'Hip Thrust': 'hip_thrust',
  'Face Pull': 'face_pull',
  'Farmer Carry': 'farmer',
  'Side Plank': 'side_plank',
  'Incline walk treadmill (alternatif: sepeda statis / elliptical)': 'treadmill',
  'Sepeda statis / rowing machine': 'bike',
  'Jalan santai 20 menit + peregangan 10 menit': 'walk',
  // Alternatif
  'Smith Machine Squat': 'squat_smith',
  'Hack Squat (mesin)': 'hack_squat',
  'Bulgarian Split Squat (dumbbell)': 'bulgarian',
  'Bodyweight Squat (tempo pelan)': 'squat_bw',
  'Goblet Squat (dumbbell)': 'squat_goblet',
  'Assisted Pull-up (mesin)': 'pullup',
  'Pull-up negatif': 'pullup_neg',
  'Inverted Row (bar / Smith)': 'inverted_row',
  'Dumbbell Pullover': 'pullover',
  'Machine Row (chest-supported)': 'machine_row',
  'Barbell Bent-over Row': 'bb_row',
  'Barbell Bench Press': 'bench_bar',
  'Smith Machine Bench Press': 'bench_smith',
  'Chest Press (mesin)': 'chest_press',
  'Push-up': 'pushup',
  'Push-up (tambah beban / rompi)': 'pushup',
  'Incline Barbell Press': 'incline_bar',
  'Incline Smith Machine Press': 'incline_bar',
  'Incline Chest Press (mesin)': 'incline_machine',
  'Feet-elevated Push-up': 'pushup_fe',
  'Shoulder Press (mesin)': 'shoulder_machine',
  'Barbell Overhead Press (berdiri)': 'ohp',
  'Arnold Press (dumbbell)': 'shoulder_db',
  'Pike Push-up': 'pike',
  'Barbell Romanian Deadlift': 'rdl_bar',
  'Single-leg RDL (dumbbell)': 'rdl_single',
  'Back Extension (hyperextension)': 'back_ext',
  'Cable Pull-through': 'pull_through',
  'Plank di lutut': 'knee_plank',
  'Hollow Hold': 'hollow',
  'Bird Dog': 'bird_dog',
  'Lying Leg Raise': 'leg_raise',
  'Reverse Lunges (di tempat)': 'lunge',
  'Step-up (bangku / box)': 'step_up',
  'Cable Lateral Raise': 'lateral_cable',
  'Lateral Raise (mesin)': 'lateral_machine',
  'Band Lateral Raise': 'lateral_band',
  'Overhead Dumbbell Triceps Extension': 'overhead_ext',
  'Dumbbell Skull Crusher': 'skull',
  'Bench Dip': 'bench_dip',
  'Barbell / EZ-bar Curl': 'curl_bar',
  'Cable Curl': 'curl_cable',
  'Hammer Curl (dumbbell)': 'curl_db',
  'Dumbbell Leg Curl (tengkurap di bangku)': 'leg_curl_db',
  'Sliding Leg Curl (handuk)': 'sliding_curl',
  'Single-leg Glute Bridge': 'sl_bridge',
  'Calf Raise di mesin Leg Press': 'calf_press',
  'Single-leg Calf Raise (dumbbell)': 'calf_single',
  'Seated Calf Raise': 'calf_seated',
  'Glute Bridge (dumbbell di pinggul)': 'glute_bridge',
  'Smith Machine Hip Thrust': 'hip_thrust',
  'Reverse Dumbbell Fly': 'reverse_fly',
  'Reverse Pec Deck (mesin)': 'pec_deck',
  'Band Pull-apart': 'band_pull_apart',
  'Suitcase Carry (satu tangan)': 'suitcase',
  'Farmer Hold (di tempat)': 'farmer_hold',
  'Side Plank di lutut': 'side_plank_knee',
  'Pallof Press (kabel / band)': 'pallof',
  'Sepeda statis': 'bike',
  Elliptical: 'elliptical',
  'Stair climber': 'stair',
  'Jalan cepat di luar': 'walk',
  'Rowing machine': 'rowing',
  Treadmill: 'treadmill',
  'Tanpa alat (high knees / jumping jack)': 'jack',
  // Di rumah
  'Goblet Squat pakai ransel / galon': 'squat_goblet',
  'Split Squat kaki di kursi': 'bulgarian',
  'Table Row (di bawah meja)': 'inverted_row',
  'Row pakai ransel (dua tangan)': 'bb_row',
  'Towel Row di pintu': 'inverted_row',
  'Row satu tangan pakai ransel / galon': 'db_row',
  'Push-up tangan di kursi': 'pushup',
  'Push-up pakai ransel': 'pushup',
  'Shoulder Press pakai botol / galon': 'shoulder_db',
  'Single-leg RDL (tanpa beban / botol)': 'rdl_single',
  'RDL pakai ransel': 'rdl_db',
  'Step-up di anak tangga / kursi': 'step_up',
  'Lateral Raise pakai botol air': 'lateral_db',
  'Chair Dip (di kursi)': 'bench_dip',
  'Diamond Push-up': 'pushup',
  'Overhead Extension pakai botol / galon': 'overhead_ext',
  'Curl pakai botol / galon': 'curl_db',
  'Curl pakai ransel': 'curl_bar',
  'Towel Curl (injak handuk)': 'curl_db',
  'Single-leg Calf Raise di anak tangga': 'calf_single',
  'Calf Raise (tanpa beban)': 'calf_raise',
  'Hip Thrust punggung di sofa': 'hip_thrust',
  'Glute Bridge pakai ransel': 'glute_bridge',
  'Reverse Fly pakai botol': 'reverse_fly',
  'Farmer Carry pakai galon / tas belanja': 'farmer',
  'Naik turun tangga': 'stair',
  'Jalan di tempat + step (video/musik)': 'walk',
  'Lari interval di luar': 'walk',
  'Naik turun tangga cepat': 'stair',
};

export const animFor = (exercise: string): Anim | undefined => {
  const id = EXERCISE_ANIM[exercise];
  return id ? ANIMS[id] : undefined;
};
