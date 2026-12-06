# Spesifikasi Aplikasi FitQuest 30 Hari

Dec 6, 2026 · @fad

FitQuest adalah web app (PWA) untuk iPhone yang mengubah program turun berat badan 30 hari menjadi misi harian, lengkap dengan karakter yang tumbuh dari kurus menjadi berotot seiring latihan diselesaikan. Dokumen ini ditulis untuk diberikan ke Claude Code sebagai satu-satunya sumber kebutuhan.

## Cara pakai dokumen ini di Claude Code

1. Buat akun GitHub (gratis) kalau belum punya, lalu buat repository kosong bernama `fitquest`.
2. Buka claude.ai/code dari Safari di iPhone dan hubungkan ke repository tersebut.
3. Export dokumen ini ke Markdown, lalu tempel isinya sebagai file `SPEC.md` di repository (atau tempel langsung di chat Claude Code).
4. Kirim prompt: "Baca SPEC.md. Kerjakan Fase 1 saja, deploy ke GitHub Pages, lalu beri saya link-nya. Tanyakan kalau ada yang ambigu."
5. Coba hasilnya di iPhone, lalu lanjut ke fase berikutnya satu per satu. Jangan minta semua fase sekaligus supaya mudah dicek.

## Ringkasan produk

Satu pengguna, satu perangkat, tanpa server: semua data tersimpan di iPhone.

| Hal | Keterangan |
| --- | --- |
| Pengguna | 1 orang, tinggi 174 cm, berat awal 83 kg, target 79 kg dalam 30 hari dan 72–75 kg jangka panjang |
| Perangkat | iPhone XR (layar 414 × 896 pt, iOS 18), Safari, dipasang lewat Add to Home Screen |
| Batasan | Tidak ada Mac, jadi bukan aplikasi native. Tidak ada backend dan tidak ada login |
| Bahasa UI | Bahasa Indonesia santai |
| Inti pengalaman | Buka aplikasi, lihat misi hari ini, centang, dapat XP, karakter tumbuh |
| Di luar cakupan v1 | Push notification, sinkronisasi antar perangkat, akses langsung ke Apple Health |

## Misi harian, XP, level, streak, badge

Setiap hari ada sampai 9 misi. Hari yang sempurna bernilai sekitar 165 XP, dan mengikuti program dengan baik selama 30 hari membawa karakter ke tahap 4.

### Daftar misi

| Misi | Kapan muncul | Cara selesai | XP |
| --- | --- | --- | --- |
| Misi utama: latihan hari ini | Setiap hari, isinya dari jadwal | Semua gerakan di Mode Latihan dicentang, atau tombol "Selesai" untuk cardio | 50 |
| Misi utama hari rest: jalan santai 20 menit + peregangan 10 menit | Hari Rest | Dicentang manual | 30 |
| Capai target langkah | Setiap hari | Langkah tercatat ≥ target hari itu. Bonus +10 XP kalau ≥ 12.000 | 20 |
| Protein tercapai | Setiap hari | Protein tercatat ≥ target (default 140 g) | 15 |
| Kalori dalam rentang | Setiap hari | Kalori tercatat di antara batas bawah dan atas (default 1.900–2.200 kkal) | 15 |
| Minum 2,5 liter | Setiap hari | Tombol +250 ml sampai 10 kali | 10 |
| Tidur ≥ 7 jam | Setiap hari, dicatat untuk tidur semalam | Input jam tidur | 10 |
| Tanpa minuman manis | Setiap hari | Dicentang manual | 10 |
| Timbang pagi | Senin, Rabu, Jumat | Input berat | 5 |
| Ukur pinggang | Minggu | Input lingkar pinggang | 5 |

Bonus hari sempurna: +20 XP kalau semua misi hari itu selesai.

### Level

- XP kumulatif untuk mencapai level L = 25 × L × (L − 1). Contoh: level 5 = 500 XP, level 10 = 2.250 XP, level 15 = 5.250 XP.
- Bar XP di beranda menampilkan progres menuju level berikutnya.

### Streak

- Streak bertambah setiap hari misi utama selesai (termasuk misi hari rest).
- Setiap minggu pengguna mendapat 1 Streak Freeze otomatis yang dipakai kalau satu hari terlewat. Tidak bisa ditumpuk.
- Bonus streak: 7 hari +50 XP, 14 hari +100 XP, 21 hari +150 XP, 30 hari +300 XP.

### Boss mingguan

Setiap minggu program (Minggu 1 sampai Minggu 4) adalah satu "boss". Boss kalah kalau semua sesi angkat beban dan cardio minggu itu selesai, hadiahnya +100 XP dan satu badge.

### Stat RPG

Tiga stat ditampilkan sebagai bar di layar karakter, masing-masing 0–100:

- STR (kekuatan): naik dari sesi angkat beban dan kenaikan beban yang dicatat.
- END (stamina): naik dari sesi cardio, HIIT, dan target langkah.
- DISC (disiplin): naik dari misi nutrisi, air, tidur, dan streak.

### Badge

| Badge | Syarat |
| --- | --- |
| Langkah Pertama | Sesi latihan pertama selesai |
| Boss Minggu 1–4 | Mengalahkan boss minggu tersebut (4 badge) |
| 10K Club | 10.000 langkah dalam satu hari |
| Protein Pro | Target protein tercapai 7 hari berturut-turut |
| Tidur Juara | Tidur ≥ 7 jam selama 7 hari berturut-turut |
| Minus 1, Minus 3, Minus 5 | Rata-rata berat 7 hari turun 1, 3, 5 kg dari berat awal |
| Target Bulan Ini | Rata-rata berat 7 hari ≤ 79 kg |
| Konsisten 30 | Streak 30 hari |
| Angkat Lebih Berat | Beban satu gerakan naik dibanding minggu pertama |

## Karakter yang berevolusi

Karakter naik tahap berdasarkan level dan jumlah sesi latihan yang selesai, bukan berdasarkan angka timbangan, supaya yang dihargai adalah konsistensi. Karakter tidak pernah mundur tahap; kalau pengguna absen, karakter hanya terlihat lesu sampai misi berikutnya selesai.

### Tahapan

| Tahap | Nama | Syarat | Tampilan |
| --- | --- | --- | --- |
| 1 | Rookie | Awal | Badan kurus, bahu sempit, lengan tipis, postur sedikit bungkuk, ekspresi ragu |
| 2 | Starter | Level 4 dan ≥ 6 sesi | Postur tegak, lengan sedikit berisi, ekspresi lebih percaya diri |
| 3 | Athlete | Level 7 dan ≥ 12 sesi | Bahu mulai melebar, dada dan lengan terbentuk, pinggang ramping |
| 4 | Fit | Level 11 dan ≥ 18 sesi | Bentuk V jelas, dada dan bahu penuh, perut rata |
| 5 | Beast | Level 15 dan (≥ 40 sesi atau target berat akhir tercapai) | Berotot penuh, garis otot perut samar, efek aura saat idle |

"Sesi" = hari dengan misi utama latihan selesai, tidak termasuk misi hari rest.

### Pilihan tipe awal

Di onboarding pengguna memilih tipe badan awal karakter: **Kurus** (default, sesuai tabel di atas) atau **Berisi** (tahap 1 dengan perut buncit dan badan lebih lebar, lalu tahap 2–3 mengecil dulu sebelum berotot). Tahap 4 dan 5 sama untuk kedua tipe.

### Cara menggambar

- Karakter orisinal buatan sendiri, bukan tokoh yang sudah ada. Gaya kartun sederhana dan ramah, tampak depan seluruh badan.
- Dibuat sebagai satu SVG berparameter: lebar bahu, ukuran dada, ketebalan lengan dan kaki, lebar pinggang, ukuran perut, sudut postur, ekspresi wajah. Setiap tahap adalah satu set nilai parameter.
- Perubahan antar tahap dianimasikan (interpolasi parameter sekitar 1,5 detik) dalam layar evolusi penuh dengan efek cahaya dan tulisan "Evolusi! Tahap 3: Athlete".
- Animasi kecil: bernapas saat idle, pose flex ketika misi selesai, lompat kecil ketika naik level.
- Kosmetik yang terbuka dari badge: ikat kepala (Boss Minggu 1), sepatu lari (10K Club), kaos tanpa lengan (Boss Minggu 3), sabuk juara (Konsisten 30). Pengguna bisa memakai atau melepasnya.
- Pengguna bisa memberi nama karakter dan memilih warna kulit serta warna baju.

## Layar dan alur aplikasi

Aplikasi punya 4 tab di bawah (Misi, Latihan, Progres, Karakter) plus Pengaturan dari ikon di pojok kanan atas. Onboarding muncul sekali saat pertama dibuka.

1. **Onboarding** (sekali): sapaan, nama karakter, tipe badan awal, warna kulit dan baju, konfirmasi profil yang sudah terisi (tinggi, berat awal, target, tanggal mulai 6 Desember 2026), lalu instruksi singkat Add to Home Screen kalau aplikasi dibuka di tab Safari biasa.
2. **Misi (beranda)**:
   - Atas: karakter berukuran besar, nama, tahap, level, bar XP, jumlah streak dengan ikon api, sisa Streak Freeze.
   - Kartu "Hari ke-N dari 30" dengan rencana latihan hari ini dan tombol Mulai yang membuka Mode Latihan.
   - Daftar misi sebagai checklist. Misi yang butuh angka (langkah, berat, kalori, protein, tidur, pinggang) membuka input sheet kecil dari bawah dengan keyboard angka.
   - Air: 10 ikon gelas yang diketuk satu per satu.
   - Setiap misi selesai: animasi "+XP" yang melayang ke bar XP dan karakter melakukan pose flex.
   - Bisa geser ke hari kemarin untuk melengkapi catatan yang terlewat (maksimal 2 hari ke belakang, XP tetap dihitung).
3. **Mode Latihan**:
   - Daftar gerakan sesi hari ini. Setiap gerakan bisa dibuka untuk melihat tips dan daftar set.
   - Setiap set: input beban (kg) dan repetisi, terisi otomatis dari sesi terakhir gerakan yang sama, lalu tombol centang.
   - Setelah set dicentang, timer istirahat mulai otomatis sesuai durasi gerakan, dengan bunyi pendek di akhir.
   - Untuk sesi cardio dan HIIT: timer durasi dan, untuk HIIT, timer interval otomatis (30 detik cepat, 90 detik pelan, 8 putaran).
   - Tombol Selesaikan Sesi menampilkan ringkasan (total set, total volume kg, XP didapat).
4. **Progres**:
   - Grafik berat: titik harian dan garis rata-rata 7 hari, dengan garis target 79 kg dan 74 kg.
   - Grafik lingkar pinggang mingguan.
   - Grafik batang langkah harian dengan garis target.
   - Kalender 30 hari yang mewarnai setiap hari sesuai jumlah misi selesai.
   - Riwayat beban per gerakan.
5. **Karakter**: karakter besar, tahap saat ini dan syarat tahap berikutnya, bar STR/END/DISC, koleksi badge (yang terkunci tampil abu-abu dengan syaratnya), lemari kosmetik.
6. **Pengaturan**: target kalori dan protein, berat awal dan target, tanggal mulai, export data ke file JSON, import dari file JSON, panduan setup Shortcuts, reset semua data dengan konfirmasi dua kali.

## Data program

Semua data di bawah dimasukkan sebagai seed data di kode (misalnya `src/data/program.ts`), dan nilai profil bisa diubah di Pengaturan.

### Profil default

| Field | Nilai |
| --- | --- |
| Tinggi | 174 cm |
| Berat awal | 83 kg |
| Target bulan ini | 79 kg |
| Target akhir | 74 kg (rentang 72–75 kg) |
| Tanggal mulai | 2026-12-06 (Minggu) |
| Kalori harian | 1.900–2.200 kkal |
| Protein harian | 140 g |
| Air harian | 2.500 ml |
| Tidur minimum | 7 jam |

### Jadwal 30 hari

Hari ke-30 (4 Januari 2027) sekaligus hari evaluasi: timbang akhir dan foto. Kode sesi merujuk ke daftar gerakan di bawah.

| Hari | Tanggal | Sesi | Target langkah | Misi khusus |
| --- | --- | --- | --- | --- |
| 1 | 2026-12-06 | FBA + incline walk 15 menit | 7.000 |  |
| 2 | 2026-12-07 | CARDIO 30 menit | 7.000 | Timbang |
| 3 | 2026-12-08 | FBB | 7.000 |  |
| 4 | 2026-12-09 | CARDIO 30 menit | 7.000 | Timbang |
| 5 | 2026-12-10 | FBA | 7.000 |  |
| 6 | 2026-12-11 | REST | 7.000 | Timbang |
| 7 | 2026-12-12 | BEBAS (renang, futsal, badminton) | 7.000 |  |
| 8 | 2026-12-13 | REST | 7.000 | Ukur pinggang |
| 9 | 2026-12-14 | UPPER | 8.500 | Timbang |
| 10 | 2026-12-15 | CARDIO 40 menit | 8.500 |  |
| 11 | 2026-12-16 | LOWER | 8.500 | Timbang |
| 12 | 2026-12-17 | CARDIO 40 menit + CORE | 8.500 |  |
| 13 | 2026-12-18 | FBC | 8.500 | Timbang |
| 14 | 2026-12-19 | BEBAS 30–60 menit | 8.500 |  |
| 15 | 2026-12-20 | REST | 8.500 | Ukur pinggang |
| 16 | 2026-12-21 | UPPER | 10.000 | Timbang |
| 17 | 2026-12-22 | CARDIO 40 menit | 10.000 |  |
| 18 | 2026-12-23 | LOWER | 10.000 | Timbang |
| 19 | 2026-12-24 | CARDIO 40 menit + CORE | 10.000 |  |
| 20 | 2026-12-25 | FBC | 10.000 | Timbang |
| 21 | 2026-12-26 | HIIT + BEBAS | 10.000 |  |
| 22 | 2026-12-27 | REST | 10.000 | Ukur pinggang |
| 23 | 2026-12-28 | UPPER | 10.000 | Timbang |
| 24 | 2026-12-29 | CARDIO 40 menit | 10.000 |  |
| 25 | 2026-12-30 | LOWER | 10.000 | Timbang |
| 26 | 2026-12-31 | CARDIO 40 menit + CORE | 10.000 |  |
| 27 | 2027-01-01 | FBC | 10.000 | Timbang |
| 28 | 2027-01-02 | HIIT + BEBAS | 10.000 |  |
| 29 | 2027-01-03 | REST | 10.000 | Ukur pinggang |
| 30 | 2027-01-04 | UPPER | 10.000 | Timbang akhir dan foto |

Pembagian minggu untuk boss mingguan: Minggu 1 = hari 1–8, Minggu 2 = hari 9–15, Minggu 3 = hari 16–22, Minggu 4 = hari 23–30. Setelah hari 30, aplikasi menawarkan mengulang pola Minggu 4 sebagai siklus berikutnya.

### Daftar gerakan per sesi

| Sesi | Gerakan | Set × reps | Istirahat | Tips |
| --- | --- | --- | --- | --- |
| FBA | Goblet Squat / Leg Press | 3 × 10–12 | 90 dtk | Turun sampai paha sejajar lantai, punggung tegak |
| FBA | Lat Pulldown | 3 × 10–12 | 90 dtk | Tarik ke dada atas, bahu turun, jangan ayun badan |
| FBA | Dumbbell Bench Press | 3 × 10–12 | 90 dtk | Siku sekitar 45° dari badan, turunkan pelan |
| FBA | Romanian Deadlift (dumbbell) | 3 × 10 | 90 dtk | Dorong pinggul ke belakang, punggung lurus |
| FBA | Seated Cable Row | 3 × 10–12 | 75 dtk | Dada tegak, tarik siku ke belakang |
| FBA | Plank | 3 × 30–45 dtk | 45 dtk | Badan lurus, perut dan bokong dikencangkan |
| FBB | Leg Press | 3 × 12 | 90 dtk | Jangan kunci lutut di atas |
| FBB | Incline Dumbbell Press | 3 × 10–12 | 90 dtk | Sandaran bangku sekitar 30° |
| FBB | One-arm Dumbbell Row | 3 × 10–12 per sisi | 75 dtk | Tarik dumbbell ke arah pinggul |
| FBB | Walking Lunges | 3 × 10 per kaki | 90 dtk | Lutut belakang hampir menyentuh lantai |
| FBB | Dumbbell Shoulder Press (duduk) | 3 × 10–12 | 75 dtk | Jangan melengkungkan punggung bawah |
| FBB | Dead Bug | 3 × 10 per sisi | 45 dtk | Punggung bawah menempel di lantai |
| UPPER | Bench Press (barbell / dumbbell) | 3 × 8–10 | 120 dtk | Gerakan utama, naikkan beban tiap minggu |
| UPPER | Lat Pulldown | 3 × 10–12 | 90 dtk |  |
| UPPER | Seated Dumbbell Shoulder Press | 3 × 10–12 | 90 dtk |  |
| UPPER | Seated Cable Row | 3 × 10–12 | 90 dtk |  |
| UPPER | Lateral Raise | 3 × 12–15 | 60 dtk | Beban ringan, angkat sampai setinggi bahu |
| UPPER | Triceps Pushdown | 2 × 12–15 | 60 dtk | Siku menempel di samping badan |
| UPPER | Dumbbell Biceps Curl | 2 × 12–15 | 60 dtk | Jangan ayun badan |
| LOWER | Squat (barbell / goblet) | 3 × 8–10 | 120 dtk | Gerakan utama, naikkan beban tiap minggu |
| LOWER | Romanian Deadlift | 3 × 8–10 | 120 dtk | Gerakan dari pinggul |
| LOWER | Leg Press | 3 × 12 | 90 dtk |  |
| LOWER | Leg Curl (mesin) | 3 × 12 | 60 dtk | Turunkan pelan |
| LOWER | Walking Lunges | 2 × 10 per kaki | 90 dtk |  |
| LOWER | Calf Raise | 3 × 15 | 45 dtk | Tahan 1 detik di atas |
| FBC | Leg Press | 3 × 10–12 | 90 dtk |  |
| FBC | Incline Dumbbell Press | 3 × 10–12 | 90 dtk |  |
| FBC | Assisted Pull-up / Lat Pulldown | 3 × 8–12 | 90 dtk | Pakai mesin assisted kalau belum kuat |
| FBC | Hip Thrust | 3 × 10–12 | 90 dtk | Dorong lewat tumit, tahan 1 detik di atas |
| FBC | Face Pull | 3 × 15 | 60 dtk | Bagus untuk postur bahu |
| FBC | Farmer Carry | 3 × 30 m | 60 dtk | Dumbbell berat, jalan tegak |
| CORE | Plank | 3 × 45 dtk | 45 dtk |  |
| CORE | Dead Bug | 3 × 10 per sisi | 45 dtk |  |
| CORE | Side Plank | 2 × 30 dtk per sisi | 30 dtk |  |
| CARDIO | Incline walk treadmill (alternatif: sepeda statis / elliptical) | Sesuai durasi di jadwal | — | Incline 8–12, 4,5–5,5 km/jam, masih bisa ngobrol tapi napas agak berat |
| HIIT | Sepeda statis / rowing machine | 8 × (30 dtk cepat + 90 dtk pelan) | — | Pemanasan dan pendinginan masing-masing 5 menit |
| BEBAS | Renang, futsal, badminton, hiking, atau sejenisnya | 30–60 menit | — | Dicentang manual |
| REST | Jalan santai 20 menit + peregangan 10 menit | — | — | Misi utama hari rest |

Aturan progresi yang ditampilkan di Mode Latihan: kalau semua set suatu gerakan mencapai batas atas repetisi, tampilkan saran "Naikkan beban 1–2,5 kg minggu depan".

## Model data dan penyimpanan

Data disimpan di IndexedDB lewat Dexie, satu catatan per hari ditambah log latihan per set. XP, level, streak, dan badge dihitung ulang dari data mentah setiap kali dibutuhkan (fungsi murni), bukan disimpan, supaya edit hari kemarin selalu konsisten.

```ts
interface Profile {
  characterName: string;
  startBodyType: 'kurus' | 'berisi';
  skinColor: string;
  outfitColor: string;
  equippedCosmetics: string[];
  heightCm: number;          // 174
  startWeightKg: number;     // 83
  monthTargetKg: number;     // 79
  finalTargetKg: number;     // 74
  startDate: string;         // '2026-12-06'
  kcalMin: number;           // 1900
  kcalMax: number;           // 2200
  proteinG: number;          // 140
  waterMl: number;           // 2500
  sleepMinH: number;         // 7
}

interface DayLog {
  date: string;              // 'YYYY-MM-DD', primary key
  mainMissionDone: boolean;
  steps?: number;
  weightKg?: number;
  waistCm?: number;
  kcal?: number;
  proteinG?: number;
  waterMl: number;
  sleepH?: number;
  noSugaryDrink: boolean;
  note?: string;
  streakFreezeUsed?: boolean;
}

interface SetLog {
  id?: number;
  date: string;
  session: 'FBA' | 'FBB' | 'FBC' | 'UPPER' | 'LOWER' | 'CORE';
  exercise: string;
  setIndex: number;
  weightKg?: number;
  reps?: number;
  done: boolean;
}

interface SeenEvent {          // agar animasi level up, evolusi, badge hanya tampil sekali
  id: string;                  // misal 'badge:10k', 'stage:3', 'level:7'
  seenAt: string;
}
```

- Saat pertama dibuka, panggil `navigator.storage.persist()` supaya iOS tidak menghapus data.
- Export menghasilkan satu file JSON berisi semua tabel plus versi skema. Import memvalidasi versi lalu mengganti semua data setelah konfirmasi.
- Data aplikasi yang dibuka dari home screen terpisah dari tab Safari biasa. Onboarding harus mengingatkan untuk selalu membuka dari ikon home screen.

## Teknologi, PWA, deploy, dan integrasi Shortcuts

### Stack

| Bagian | Pilihan |
| --- | --- |
| Framework | React + Vite + TypeScript |
| Gaya | Tailwind CSS, tema gelap default dengan aksen warna neon ala game |
| State | Zustand |
| Penyimpanan | Dexie (IndexedDB) |
| Animasi | Framer Motion |
| Grafik | Recharts |
| PWA | vite-plugin-pwa (manifest + service worker, bisa jalan offline) |
| Tes | Vitest untuk fungsi XP, level, streak, badge, dan tahap karakter |
| Hosting | GitHub Pages lewat GitHub Actions, dengan `base` Vite sesuai nama repo |

### Syarat khusus iOS

- Meta tag `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style` = black-translucent, dan `viewport-fit=cover`.
- `apple-touch-icon` 180 × 180 px bergambar wajah karakter tahap 1.
- Hormati safe area (`env(safe-area-inset-*)`) untuk notch dan home indicator.
- Target sentuh minimal 44 × 44 pt. Input angka memakai `inputmode="decimal"` atau `"numeric"`.
- Uji di viewport 414 × 896. Suara timer dimainkan lewat Web Audio setelah interaksi pengguna, karena iOS tidak mendukung getar dari web.

### Import dari Shortcuts

Web app tidak bisa membaca Apple Health, jadi data langkah dan berat dikirim lewat aplikasi Shortcuts bawaan iPhone.

- Aplikasi menerima URL `<alamat-app>/#/import?date=2026-12-07&steps=8234&weight=82.4`. Semua parameter opsional kecuali `date` (default hari ini).
- Nilai divalidasi (langkah 0–100.000, berat 30–250 kg), disimpan ke DayLog, misi terkait otomatis selesai, muncul toast "Langkah 8.234 tersimpan", lalu parameter dihapus dari URL.
- Halaman Pengaturan berisi panduan setup langkah demi langkah:
  1. Buka Shortcuts, tab Automation, buat Personal Automation "Time of Day" pukul 21.00 setiap hari, pilih Run Immediately.
  2. Tambah aksi Find Health Samples: Steps, tanggal hari ini.
  3. Tambah aksi Calculate Statistics: Sum.
  4. Tambah aksi URL dengan alamat import di atas, isi `steps` dari hasil Sum, lalu aksi Open URLs.
- Data hanya berpindah di dalam iPhone; tidak ada server yang menerima data.

### Notifikasi

Push notification di PWA iOS butuh server, jadi tidak ada di v1. Sebagai gantinya, onboarding menyarankan membuat pengingat harian di aplikasi Reminders, atau menambahkan aksi Show Notification di otomasi Shortcuts yang sama.

## Batasan kesehatan dalam aplikasi

Game-nya harus mendorong kebiasaan sehat, bukan diet ekstrem, jadi aturan berikut wajib diterapkan.

- Misi kalori hanya selesai kalau kalori berada di dalam rentang. Kalori di bawah 1.500 kkal tidak mendapat XP dan memunculkan pesan lembut: "Kalori terlalu rendah bisa bikin otot ikut turun. Coba tambah protein."
- Kalau rata-rata berat 7 hari turun lebih dari 1,5 kg per minggu setelah minggu pertama, tampilkan peringatan untuk menambah makan dan mempertimbangkan konsultasi ke dokter.
- Tidak ada XP atau badge untuk kecepatan turun berat. Badge berat hanya berdasarkan milestone, dan memakai rata-rata 7 hari, bukan angka harian.
- Hari rest adalah misi, bukan hukuman. Tidak ada XP tambahan untuk latihan di hari rest.
- Tidak ada mekanik hukuman: XP tidak berkurang dan karakter tidak mundur tahap.
- Teks di Pengaturan: "Aplikasi ini bukan pengganti saran medis. Konsultasikan ke dokter kalau punya kondisi kesehatan tertentu."

## Tahapan pengerjaan dan kriteria selesai

Kerjakan satu fase per sesi Claude Code. Setiap fase selesai kalau semua kriterianya terpenuhi dan aplikasi sudah ter-deploy.

### Fase 1: Fondasi dan misi harian

- [ ] Proyek React + Vite + TypeScript dengan PWA, ter-deploy otomatis ke GitHub Pages
- [ ] Bisa dipasang lewat Add to Home Screen dan terbuka full screen tanpa address bar
- [ ] Seed data profil, jadwal 30 hari, dan daftar gerakan
- [ ] Onboarding (tanpa karakter dulu, cukup nama dan profil)
- [ ] Beranda menampilkan hari ke-N, rencana hari ini, dan checklist misi yang tersimpan di IndexedDB
- [ ] Data tetap ada setelah aplikasi ditutup dan dibuka lagi, dan aplikasi bisa dibuka offline

### Fase 2: Mode Latihan

- [ ] Daftar gerakan per sesi dengan input beban dan repetisi per set, terisi dari sesi terakhir
- [ ] Timer istirahat otomatis dengan bunyi, timer cardio, dan timer interval HIIT
- [ ] Ringkasan sesi dan saran naik beban

### Fase 3: Gamifikasi dan karakter

- [ ] Perhitungan XP, level, streak, Streak Freeze, boss mingguan, stat, dan badge sebagai fungsi murni dengan tes Vitest
- [ ] Karakter SVG berparameter dengan 5 tahap untuk tipe Kurus dan Berisi
- [ ] Animasi +XP, flex, naik level, dan layar evolusi; setiap event hanya tampil sekali
- [ ] Layar Karakter dengan badge dan kosmetik

### Fase 4: Progres, data, dan Shortcuts

- [ ] Grafik berat (harian + rata-rata 7 hari + garis target), pinggang, langkah, kalender 30 hari, riwayat beban
- [ ] Export dan import JSON
- [ ] Route import Shortcuts dengan validasi dan panduan setup di Pengaturan
- [ ] Semua batasan kesehatan diterapkan
- [ ] Dicek di viewport 414 × 896: tidak ada elemen tertutup notch atau home indicator
