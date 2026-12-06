import { useState } from 'react';

/**
 * Tampil kalau URL import dibuka di Safari biasa, bukan dari app di home screen.
 * Penyimpanan Safari terpisah dari app, jadi data perlu ditempel manual.
 */
export default function BrowserImportNotice({ url, onClose }: { url: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-center bg-bg px-6 pt-safe pb-safe">
      <div className="text-5xl">📋</div>
      <h1 className="mt-3 text-2xl font-black text-white">Hampir sampai!</h1>
      <p className="mt-2 text-gray-300">
        iPhone membuka link ini di <b>Safari</b>, padahal data FitQuest tersimpan di app yang ada di <b>home screen</b>. Keduanya
        tidak berbagi data.
      </p>
      <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-gray-300">
        <li>Ketuk “Salin data” di bawah (kalau Shortcut-mu sudah pakai Copy to Clipboard, lewati).</li>
        <li>Buka FitQuest dari ikon home screen.</li>
        <li>
          Ketuk <b>📋 Tempel dari Shortcuts</b> di bawah daftar misi.
        </li>
      </ol>
      <button onClick={copy} className="mt-6 min-h-12 rounded-2xl bg-neon font-bold text-bg">
        {copied ? 'Tersalin ✓' : 'Salin data'}
      </button>
      <button onClick={onClose} className="mt-2 min-h-12 rounded-2xl bg-panel font-semibold text-gray-300">
        Tutup
      </button>
    </div>
  );
}
