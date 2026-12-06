// Bunyi timer lewat Web Audio. iOS hanya mengizinkan audio setelah interaksi pengguna,
// jadi context dibuat/di-resume pada sentuhan pertama dan setiap sentuhan berikutnya.
// Catatan: tombol senyap (silent switch) iPhone ikut membisukan bunyi ini.

let ctx: AudioContext | null = null;

export function unlockAudio(): void {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state !== 'running') void ctx.resume();
  } catch {
    /* abaikan */
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', unlockAudio, { passive: true });
}

/** Bunyi pendek; `count` kali dengan jeda. */
export function beep(freq = 880, durMs = 160, count = 1, gapMs = 110): void {
  if (!ctx || ctx.state !== 'running') return;
  const t0 = ctx.currentTime + 0.02;
  for (let i = 0; i < count; i++) {
    const start = t0 + (i * (durMs + gapMs)) / 1000;
    const end = start + durMs / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.5, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(end + 0.02);
  }
}

export const sounds = {
  restDone: () => beep(988, 180, 3),
  targetReached: () => beep(1175, 220, 3),
  fast: () => beep(1320, 140, 2, 80),
  slow: () => beep(660, 300, 1),
  finished: () => beep(880, 250, 4),
};
