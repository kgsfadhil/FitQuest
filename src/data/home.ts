// Versi latihan di rumah: tanpa alat, atau pakai barang rumahan (ransel berisi buku, botol air, galon, kursi, handuk).
// Kunci = nama gerakan asli di program. Pilihan pertama = default saat Mode Rumah aktif.
import type { Alternative } from './alternatives';

const BW = true;

const SQUAT: Alternative[] = [
  { name: 'Bodyweight Squat (tempo pelan)', reps: '15–20', bw: BW, tips: 'Turun 3 detik, tahan 1 detik di bawah, naik biasa' },
  { name: 'Goblet Squat pakai ransel / galon', tips: 'Peluk ransel berisi buku atau galon di depan dada, punggung tegak' },
  { name: 'Split Squat kaki di kursi', reps: '10 per kaki', bw: BW, tips: 'Kaki belakang di kursi, turun lurus ke bawah. Tambah ransel kalau terlalu ringan' },
];

const SQUAT_HEAVY: Alternative[] = [
  { name: 'Split Squat kaki di kursi', reps: '8–12 per kaki', bw: BW, tips: 'Gerakan utama di rumah. Terlalu ringan? Pakai ransel berisi buku' },
  { name: 'Goblet Squat pakai ransel / galon', reps: '12–15', tips: 'Ransel penuh buku atau galon di depan dada' },
  { name: 'Bodyweight Squat (tempo pelan)', reps: '15–20', bw: BW, tips: 'Turun 3 detik, tahan 1 detik di bawah' },
];

const PULL: Alternative[] = [
  { name: 'Table Row (di bawah meja)', reps: '8–12', bw: BW, tips: 'Berbaring di bawah meja yang kokoh, pegang tepinya, tarik dada ke meja. Badan lurus' },
  { name: 'Row pakai ransel (dua tangan)', reps: '10–12', tips: 'Badan condong ±45°, punggung lurus, tarik ransel ke perut' },
  { name: 'Towel Row di pintu', reps: '10–12', bw: BW, tips: 'Handuk dililit di gagang pintu (pintu tertutup & terkunci), condong ke belakang, tarik badan ke pintu' },
];

const ROW: Alternative[] = [
  { name: 'Row satu tangan pakai ransel / galon', reps: '10–12 per sisi', tips: 'Satu tangan bertumpu di kursi, tarik beban ke arah pinggul' },
  { name: 'Table Row (di bawah meja)', reps: '8–12', bw: BW, tips: 'Meja harus kokoh. Badan lurus, tarik dada ke meja' },
  { name: 'Towel Row di pintu', reps: '10–12', bw: BW, tips: 'Pintu tertutup & terkunci. Makin miring badan, makin berat' },
];

const PUSH: Alternative[] = [
  { name: 'Push-up', reps: '8–15', bw: BW, tips: 'Badan lurus. Terlalu berat? Tangan di kursi/kasur. Terlalu ringan? Pakai ransel di punggung' },
  { name: 'Push-up tangan di kursi', reps: '10–15', bw: BW, tips: 'Versi lebih ringan. Kursi menempel dinding supaya tidak bergeser' },
  { name: 'Push-up pakai ransel', reps: '8–12', tips: 'Ransel berisi buku di punggung untuk versi lebih berat' },
];

const INCLINE: Alternative[] = [
  { name: 'Feet-elevated Push-up', reps: '8–15', bw: BW, tips: 'Kaki di kursi atau kasur, badan lurus. Melatih dada atas' },
  { name: 'Push-up', reps: '10–15', bw: BW, tips: 'Badan lurus, dada hampir menyentuh lantai' },
];

const SHOULDER: Alternative[] = [
  { name: 'Pike Push-up', reps: '8–12', bw: BW, tips: 'Pinggul tinggi, kepala turun di antara tangan. Lebih berat: kaki di kursi' },
  { name: 'Shoulder Press pakai botol / galon', reps: '12–15', tips: 'Botol air 1,5 L atau galon kecil, dorong ke atas tanpa melengkungkan punggung' },
];

const RDL: Alternative[] = [
  { name: 'Single-leg RDL (tanpa beban / botol)', reps: '10 per kaki', bw: BW, tips: 'Pinggul lurus menghadap lantai. Pegang botol air kalau terlalu ringan' },
  { name: 'RDL pakai ransel', reps: '12–15', tips: 'Peluk atau jinjing ransel berat, dorong pinggul ke belakang, punggung lurus' },
];

export const HOME_ALTERNATIVES: Record<string, Alternative[]> = {
  // FBA
  'Goblet Squat / Leg Press': SQUAT,
  'Lat Pulldown': PULL,
  'Dumbbell Bench Press': PUSH,
  'Romanian Deadlift (dumbbell)': RDL,
  'Seated Cable Row': ROW,
  Plank: [{ name: 'Plank di lutut', bw: BW, tips: 'Versi lebih ringan: lutut di lantai, badan tetap lurus' }],
  // FBB
  'Leg Press': SQUAT,
  'Incline Dumbbell Press': INCLINE,
  'One-arm Dumbbell Row': ROW,
  'Walking Lunges': [
    { name: 'Reverse Lunges (di tempat)', bw: BW, tips: 'Melangkah mundur bergantian, cocok untuk ruang sempit' },
    { name: 'Step-up di anak tangga / kursi', reps: '10 per kaki', bw: BW, tips: 'Pastikan kursi kokoh dan tidak beroda. Dorong lewat tumit' },
  ],
  'Dumbbell Shoulder Press (duduk)': SHOULDER,
  'Dead Bug': [{ name: 'Bird Dog', bw: BW, tips: 'Posisi merangkak, julurkan tangan dan kaki berlawanan, tahan 1 detik' }],
  // UPPER
  'Bench Press (barbell / dumbbell)': [
    { name: 'Push-up pakai ransel', reps: '8–12', tips: 'Gerakan utama di rumah. Tambah buku tiap minggu supaya makin berat' },
    { name: 'Push-up', reps: '10–20', bw: BW, tips: 'Badan lurus, turun pelan 2 detik' },
    { name: 'Feet-elevated Push-up', reps: '8–15', bw: BW, tips: 'Kaki di kursi untuk versi lebih berat' },
  ],
  'Seated Dumbbell Shoulder Press': SHOULDER,
  'Lateral Raise': [
    { name: 'Lateral Raise pakai botol air', reps: '15–20', tips: 'Botol 600 ml–1,5 L, angkat ke samping sampai setinggi bahu' },
    { name: 'Band Lateral Raise', tips: 'Kalau punya resistance band: injak band, angkat ke samping' },
  ],
  'Triceps Pushdown': [
    { name: 'Chair Dip (di kursi)', reps: '10–15', bw: BW, tips: 'Tangan di tepi kursi yang kokoh, siku mengarah ke belakang' },
    { name: 'Diamond Push-up', reps: '6–12', bw: BW, tips: 'Tangan rapat membentuk berlian di bawah dada. Berat? Lakukan di lutut' },
    { name: 'Overhead Extension pakai botol / galon', reps: '12–15', tips: 'Pegang dengan dua tangan di belakang kepala, siku menunjuk ke atas' },
  ],
  'Dumbbell Biceps Curl': [
    { name: 'Curl pakai botol / galon', reps: '12–15', tips: 'Botol air penuh atau galon kecil, siku menempel badan' },
    { name: 'Curl pakai ransel', reps: '10–12', tips: 'Pegang tali ransel berisi buku dengan dua tangan' },
    { name: 'Towel Curl (injak handuk)', reps: '10 per sisi', bw: BW, tips: 'Injak tengah handuk dengan satu kaki, tarik ujungnya, kaki menahan untuk memberi beban' },
  ],
  // LOWER
  'Squat (barbell / goblet)': SQUAT_HEAVY,
  'Romanian Deadlift': RDL,
  'Leg Curl (mesin)': [
    { name: 'Sliding Leg Curl (handuk)', reps: '10–12', bw: BW, tips: 'Berbaring, tumit di atas handuk di lantai licin, angkat pinggul lalu tarik tumit' },
    { name: 'Single-leg Glute Bridge', reps: '12 per kaki', bw: BW, tips: 'Dorong lewat tumit, tahan 1 detik di atas' },
  ],
  'Calf Raise': [
    { name: 'Single-leg Calf Raise di anak tangga', reps: '12–15 per kaki', bw: BW, tips: 'Ujung kaki di tepi anak tangga, pegang dinding, turun pelan sampai tumit di bawah' },
    { name: 'Calf Raise (tanpa beban)', reps: '20–25', bw: BW, tips: 'Tahan 1 detik di atas' },
  ],
  // FBC
  'Assisted Pull-up / Lat Pulldown': PULL,
  'Hip Thrust': [
    { name: 'Hip Thrust punggung di sofa', reps: '12–15', bw: BW, tips: 'Punggung atas di tepi sofa/kasur. Tambah ransel di pinggul kalau terlalu ringan' },
    { name: 'Glute Bridge pakai ransel', reps: '12–15', tips: 'Di lantai, ransel di pinggul, dorong lewat tumit' },
    { name: 'Single-leg Glute Bridge', reps: '12 per kaki', bw: BW, tips: 'Tahan 1 detik di atas' },
  ],
  'Face Pull': [
    { name: 'Reverse Fly pakai botol', reps: '15', tips: 'Badan condong, angkat botol ke samping, remas belikat' },
    { name: 'Band Pull-apart', reps: '15–20', tips: 'Kalau punya resistance band' },
  ],
  'Farmer Carry': [
    { name: 'Farmer Carry pakai galon / tas belanja', reps: '30–40 m', tips: 'Galon atau tas belanja berisi di kedua tangan, jalan tegak bolak-balik' },
    { name: 'Farmer Hold (di tempat)', reps: '30–45 dtk', tips: 'Berdiri tegak memegang beban berat' },
  ],
  'Side Plank': [{ name: 'Side Plank di lutut', bw: BW, tips: 'Versi lebih ringan' }],
  // Cardio & HIIT
  'Incline walk treadmill (alternatif: sepeda statis / elliptical)': [
    { name: 'Jalan cepat di luar', tips: 'Cari jalur menanjak kalau ada, ±5–6 km/jam' },
    { name: 'Naik turun tangga', tips: 'Tempo santai-sedang, pegang pegangan tangga' },
    { name: 'Jalan di tempat + step (video/musik)', tips: 'Angkat lutut, ayun tangan. Napas agak berat tapi masih bisa ngobrol' },
  ],
  'Sepeda statis / rowing machine': [
    { name: 'Tanpa alat (high knees / jumping jack)', tips: 'Cepat: high knees atau jumping jack. Pelan: jalan di tempat' },
    { name: 'Lari interval di luar', tips: 'Cepat: lari. Pelan: jalan santai' },
    { name: 'Naik turun tangga cepat', tips: 'Cepat: naik tangga cepat. Pelan: turun dan jalan santai. Hati-hati saat turun' },
  ],
};

/** Gerakan program yang sudah bisa dilakukan di rumah tanpa alat (tidak perlu diganti otomatis). */
export const HOME_READY = new Set(['Plank', 'Dead Bug', 'Side Plank']);

/** Gerakan program yang memakai berat badan sendiri. */
export const BODYWEIGHT_PROGRAM = new Set(['Plank', 'Dead Bug', 'Side Plank', 'Walking Lunges']);

/** Pengganti default saat Mode Rumah: slot → nama gerakan rumah. */
export const HOME_DEFAULTS: Record<string, string> = Object.fromEntries(
  Object.entries(HOME_ALTERNATIVES)
    .filter(([slot]) => !HOME_READY.has(slot))
    .map(([slot, alts]) => [slot, alts[0].name]),
);
