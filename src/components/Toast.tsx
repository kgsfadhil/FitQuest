import { useUI } from '../lib/store';

export default function Toast() {
  const toast = useUI((s) => s.toast);
  if (!toast) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4" style={{ top: 'calc(env(safe-area-inset-top) + 12px)' }}>
      <div className="animate-fade-in max-w-sm rounded-2xl bg-panel2 px-4 py-2 text-center text-sm font-semibold text-white glow">{toast}</div>
    </div>
  );
}
