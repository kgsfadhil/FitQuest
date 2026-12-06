const nf = new Intl.NumberFormat('id-ID');
export const fmtNum = (n: number): string => nf.format(n);

/** Terima "82,4" atau "82.4"; kembalikan undefined kalau kosong / tidak valid. */
export const parseDecimal = (s: string): number | undefined => {
  const t = s.trim().replace(/\s/g, '');
  if (!t) return undefined;
  // "8.234" (ribuan gaya Indonesia) untuk angka bulat besar, "82,4" desimal
  const normalized = /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t.replace(',', '.');
  const n = Number(normalized);
  return Number.isFinite(n) ? n : undefined;
};
