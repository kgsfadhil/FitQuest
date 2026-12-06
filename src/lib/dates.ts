// Semua tanggal memakai waktu lokal perangkat, format 'YYYY-MM-DD'.

export const toISODate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const parseISODate = (s: string): Date => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const todayISO = (): string => toISODate(new Date());

export const addDays = (s: string, n: number): string => {
  const d = parseISODate(s);
  d.setDate(d.getDate() + n);
  return toISODate(d);
};

/** Selisih hari kalender b - a. */
export const diffDays = (a: string, b: string): number =>
  Math.round((parseISODate(b).getTime() - parseISODate(a).getTime()) / 86_400_000);

/** 0 = Minggu ... 6 = Sabtu */
export const weekday = (s: string): number => parseISODate(s).getDay();

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export const formatDateLong = (s: string): string => {
  const d = parseISODate(s);
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
};

export const formatDateShort = (s: string): string => {
  const d = parseISODate(s);
  return `${d.getDate()} ${BULAN[d.getMonth()]}`;
};

/** True kalau string berformat 'YYYY-MM-DD' dan tanggalnya benar-benar ada. */
export const isISODate = (s: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) && toISODate(parseISODate(s)) === s;
