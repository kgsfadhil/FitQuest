// Gerakan pengganti kalau alat di gym tidak tersedia atau sedang dipakai.
// Kunci = nama gerakan asli di program (lihat program.ts). `reps` hanya diisi kalau target berbeda.

export interface Alternative {
  name: string;
  reps?: string;
  tips?: string;
  /** Pakai berat badan sendiri (saran progresi: tambah repetisi, bukan beban). */
  bw?: boolean;
}

const SQUAT_ALTS: Alternative[] = [
  { name: 'Smith Machine Squat', tips: 'Kaki sedikit di depan bar, turun sampai paha sejajar lantai' },
  { name: 'Hack Squat (mesin)', tips: 'Punggung menempel sandaran, lutut searah jari kaki' },
  { name: 'Bulgarian Split Squat (dumbbell)', reps: '10 per kaki', tips: 'Kaki belakang di bangku, badan tegak, turun lurus ke bawah' },
  { name: 'Bodyweight Squat (tempo pelan)', bw: true, reps: '15–20', tips: 'Tanpa alat: turun 3 detik, tahan 1 detik di bawah' },
];

const LEG_PRESS_ALTS: Alternative[] = [
  { name: 'Goblet Squat (dumbbell)', tips: 'Pegang dumbbell di depan dada, punggung tegak' },
  { name: 'Smith Machine Squat', tips: 'Kaki sedikit di depan bar' },
  { name: 'Hack Squat (mesin)', tips: 'Jangan kunci lutut di atas' },
  { name: 'Bulgarian Split Squat (dumbbell)', reps: '10 per kaki', tips: 'Kaki belakang di bangku' },
];

const LAT_PULLDOWN_ALTS: Alternative[] = [
  { name: 'Assisted Pull-up (mesin)', tips: 'Pakai bantuan secukupnya supaya bisa 10–12 kali' },
  { name: 'Pull-up negatif', bw: true, reps: '5–8', tips: 'Lompat ke posisi atas, turun pelan 3–5 detik' },
  { name: 'Inverted Row (bar / Smith)', bw: true, tips: 'Badan lurus, tarik dada ke bar' },
  { name: 'Dumbbell Pullover', tips: 'Lengan sedikit ditekuk, rasakan tarikan di punggung samping' },
];

const ROW_ALTS: Alternative[] = [
  { name: 'One-arm Dumbbell Row', reps: '10–12 per sisi', tips: 'Tarik dumbbell ke arah pinggul' },
  { name: 'Machine Row (chest-supported)', tips: 'Dada menempel bantalan, tarik siku ke belakang' },
  { name: 'Barbell Bent-over Row', tips: 'Badan condong ±45°, punggung lurus' },
  { name: 'Inverted Row (bar / Smith)', bw: true, tips: 'Badan lurus, tarik dada ke bar' },
];

const DB_ROW_ALTS: Alternative[] = [
  { name: 'Seated Cable Row', tips: 'Dada tegak, tarik siku ke belakang' },
  { name: 'Machine Row (chest-supported)', tips: 'Dada menempel bantalan' },
  { name: 'Barbell Bent-over Row', tips: 'Badan condong ±45°, punggung lurus' },
];

const BENCH_ALTS: Alternative[] = [
  { name: 'Barbell Bench Press', tips: 'Bar turun ke dada bawah, siku ±45°' },
  { name: 'Smith Machine Bench Press', tips: 'Turunkan pelan sampai dekat dada' },
  { name: 'Chest Press (mesin)', tips: 'Pegangan sejajar dada tengah' },
  { name: 'Push-up', bw: true, reps: '8–15', tips: 'Badan lurus. Terlalu berat? Tangan di bangku. Terlalu ringan? Kaki di bangku' },
];

const INCLINE_ALTS: Alternative[] = [
  { name: 'Incline Barbell Press', tips: 'Bangku ±30°, bar turun ke dada atas' },
  { name: 'Incline Smith Machine Press', tips: 'Bangku ±30°' },
  { name: 'Incline Chest Press (mesin)', tips: 'Dorong ke atas-depan, jangan kunci siku' },
  { name: 'Feet-elevated Push-up', bw: true, reps: '8–15', tips: 'Kaki di bangku, badan lurus' },
];

const SHOULDER_PRESS_ALTS: Alternative[] = [
  { name: 'Shoulder Press (mesin)', tips: 'Punggung menempel sandaran' },
  { name: 'Barbell Overhead Press (berdiri)', tips: 'Perut dan bokong dikencangkan, jangan melengkung' },
  { name: 'Arnold Press (dumbbell)', tips: 'Putar telapak dari menghadap badan ke depan saat mendorong' },
  { name: 'Pike Push-up', bw: true, reps: '8–12', tips: 'Tanpa alat: pinggul tinggi, kepala turun di antara tangan' },
];

const RDL_DB_ALTS: Alternative[] = [
  { name: 'Barbell Romanian Deadlift', tips: 'Bar dekat paha, dorong pinggul ke belakang' },
  { name: 'Single-leg RDL (dumbbell)', reps: '10 per kaki', tips: 'Pinggul tetap lurus menghadap lantai' },
  { name: 'Back Extension (hyperextension)', reps: '12–15', tips: 'Gerak dari pinggul, jangan melengkungkan punggung bawah' },
];

const RDL_ALTS: Alternative[] = [
  { name: 'Romanian Deadlift (dumbbell)', tips: 'Dorong pinggul ke belakang, punggung lurus' },
  { name: 'Cable Pull-through', reps: '12–15', tips: 'Membelakangi kabel, dorong pinggul ke depan' },
  { name: 'Back Extension (hyperextension)', reps: '12–15', tips: 'Gerak dari pinggul' },
];

const PLANK_ALTS: Alternative[] = [
  { name: 'Plank di lutut', bw: true, tips: 'Versi lebih ringan: lutut di lantai, badan tetap lurus' },
  { name: 'Hollow Hold', bw: true, tips: 'Punggung bawah menempel lantai, kaki dan bahu sedikit terangkat' },
];

const DEAD_BUG_ALTS: Alternative[] = [
  { name: 'Bird Dog', bw: true, tips: 'Posisi merangkak, julurkan tangan dan kaki berlawanan, tahan 1 detik' },
  { name: 'Lying Leg Raise', bw: true, reps: '10–12', tips: 'Punggung bawah tetap menempel, turunkan kaki pelan' },
];

export const ALTERNATIVES: Record<string, Alternative[]> = {
  // FBA
  'Goblet Squat / Leg Press': SQUAT_ALTS,
  'Lat Pulldown': LAT_PULLDOWN_ALTS,
  'Dumbbell Bench Press': BENCH_ALTS,
  'Romanian Deadlift (dumbbell)': RDL_DB_ALTS,
  'Seated Cable Row': ROW_ALTS,
  Plank: PLANK_ALTS,
  // FBB
  'Leg Press': LEG_PRESS_ALTS,
  'Incline Dumbbell Press': INCLINE_ALTS,
  'One-arm Dumbbell Row': DB_ROW_ALTS,
  'Walking Lunges': [
    { name: 'Reverse Lunges (di tempat)', bw: true, tips: 'Melangkah mundur, cocok kalau ruang sempit' },
    { name: 'Bulgarian Split Squat (dumbbell)', tips: 'Kaki belakang di bangku' },
    { name: 'Step-up (bangku / box)', bw: true, tips: 'Dorong lewat tumit kaki yang di atas' },
  ],
  'Dumbbell Shoulder Press (duduk)': SHOULDER_PRESS_ALTS,
  'Dead Bug': DEAD_BUG_ALTS,
  // UPPER
  'Bench Press (barbell / dumbbell)': [
    { name: 'Smith Machine Bench Press', tips: 'Gerakan utama, naikkan beban tiap minggu' },
    { name: 'Chest Press (mesin)', tips: 'Pegangan sejajar dada tengah' },
    { name: 'Push-up (tambah beban / rompi)', reps: '8–15', tips: 'Kaki di bangku untuk versi lebih berat' },
  ],
  'Seated Dumbbell Shoulder Press': SHOULDER_PRESS_ALTS,
  'Lateral Raise': [
    { name: 'Cable Lateral Raise', tips: 'Satu tangan, kabel dari bawah, angkat sampai setinggi bahu' },
    { name: 'Lateral Raise (mesin)', tips: 'Siku sedikit ditekuk' },
    { name: 'Band Lateral Raise', tips: 'Injak resistance band, angkat ke samping' },
  ],
  'Triceps Pushdown': [
    { name: 'Overhead Dumbbell Triceps Extension', tips: 'Siku menunjuk ke atas, hanya lengan bawah yang bergerak' },
    { name: 'Dumbbell Skull Crusher', tips: 'Berbaring di bangku, turunkan dumbbell ke samping kepala' },
    { name: 'Bench Dip', bw: true, reps: '10–15', tips: 'Tangan di bangku, siku mengarah ke belakang' },
  ],
  'Dumbbell Biceps Curl': [
    { name: 'Barbell / EZ-bar Curl', tips: 'Siku menempel badan' },
    { name: 'Cable Curl', tips: 'Jangan ayun badan' },
    { name: 'Hammer Curl (dumbbell)', tips: 'Telapak saling berhadapan' },
  ],
  // LOWER
  'Squat (barbell / goblet)': [
    { name: 'Smith Machine Squat', tips: 'Gerakan utama, naikkan beban tiap minggu' },
    { name: 'Hack Squat (mesin)', tips: 'Gerakan utama, naikkan beban tiap minggu' },
    { name: 'Bulgarian Split Squat (dumbbell)', reps: '8–10 per kaki', tips: 'Kaki belakang di bangku' },
  ],
  'Romanian Deadlift': RDL_ALTS,
  'Leg Curl (mesin)': [
    { name: 'Dumbbell Leg Curl (tengkurap di bangku)', tips: 'Jepit dumbbell di antara kaki, turunkan pelan' },
    { name: 'Sliding Leg Curl (handuk)', bw: true, reps: '10–12', tips: 'Berbaring, tumit di atas handuk di lantai licin, angkat pinggul lalu tarik tumit' },
    { name: 'Single-leg Glute Bridge', bw: true, reps: '12 per kaki', tips: 'Dorong lewat tumit, tahan 1 detik di atas' },
  ],
  'Calf Raise': [
    { name: 'Calf Raise di mesin Leg Press', tips: 'Ujung kaki di tepi bawah pijakan' },
    { name: 'Single-leg Calf Raise (dumbbell)', reps: '12 per kaki', tips: 'Berdiri di tepi anak tangga atau plat' },
    { name: 'Seated Calf Raise', tips: 'Tahan 1 detik di atas' },
  ],
  // FBC
  'Assisted Pull-up / Lat Pulldown': [
    { name: 'Pull-up negatif', bw: true, reps: '5–8', tips: 'Turun pelan 3–5 detik' },
    { name: 'Inverted Row (bar / Smith)', bw: true, tips: 'Badan lurus, tarik dada ke bar' },
    { name: 'Dumbbell Pullover', tips: 'Lengan sedikit ditekuk' },
  ],
  'Hip Thrust': [
    { name: 'Glute Bridge (dumbbell di pinggul)', tips: 'Di lantai, dorong lewat tumit, tahan 1 detik' },
    { name: 'Smith Machine Hip Thrust', tips: 'Punggung atas di bangku, bar di pinggul (pakai bantalan)' },
    { name: 'Cable Pull-through', reps: '12–15', tips: 'Membelakangi kabel, dorong pinggul ke depan' },
  ],
  'Face Pull': [
    { name: 'Reverse Dumbbell Fly', tips: 'Badan condong, angkat dumbbell ke samping, remas belikat' },
    { name: 'Reverse Pec Deck (mesin)', tips: 'Duduk menghadap sandaran, buka lengan ke belakang' },
    { name: 'Band Pull-apart', reps: '15–20', tips: 'Tarik band ke dada sampai belikat merapat' },
  ],
  'Farmer Carry': [
    { name: 'Suitcase Carry (satu tangan)', reps: '30 m per sisi', tips: 'Badan jangan miring' },
    { name: 'Farmer Hold (di tempat)', reps: '30–45 dtk', tips: 'Kalau tidak ada ruang jalan: berdiri tegak memegang dumbbell berat' },
  ],
  // CORE
  'Side Plank': [
    { name: 'Side Plank di lutut', bw: true, tips: 'Versi lebih ringan' },
    { name: 'Pallof Press (kabel / band)', reps: '10 per sisi', tips: 'Tahan badan agar tidak berputar' },
  ],
  // Cardio & HIIT
  'Incline walk treadmill (alternatif: sepeda statis / elliptical)': [
    { name: 'Sepeda statis', tips: 'Tahanan sedang, ±70–90 rpm, masih bisa ngobrol tapi napas agak berat' },
    { name: 'Elliptical', tips: 'Tahanan sedang, tempo stabil' },
    { name: 'Stair climber', tips: 'Tempo pelan-sedang, jangan bertumpu penuh di pegangan' },
    { name: 'Jalan cepat di luar', tips: 'Cari jalur menanjak kalau ada, ±5–6 km/jam' },
  ],
  'Sepeda statis / rowing machine': [
    { name: 'Rowing machine', tips: 'Cepat: tarikan kuat. Pelan: dayung santai' },
    { name: 'Treadmill', tips: 'Cepat: lari / jalan sangat cepat. Pelan: jalan santai. Hati-hati saat ganti kecepatan' },
    { name: 'Tanpa alat (high knees / jumping jack)', tips: 'Cepat: high knees atau jumping jack. Pelan: jalan di tempat' },
  ],
};
