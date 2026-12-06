import type { ReactNode } from 'react';

export default function Sheet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-end">
      <div className="animate-fade-in absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="animate-slide-up relative rounded-t-3xl border-t border-line bg-panel px-5 pt-3 pb-safe">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
        <div className="pb-5">{children}</div>
      </div>
    </div>
  );
}
