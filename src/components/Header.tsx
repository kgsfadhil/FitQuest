import { useUI } from '../lib/store';

export default function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  const setSettingsOpen = useUI((s) => s.setSettingsOpen);
  return (
    <header className="pt-safe sticky top-0 z-20 bg-bg/90 backdrop-blur">
      <div className="flex items-center justify-between px-4 py-2">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white">{title}</h1>
          {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
        </div>
        <button
          onClick={() => setSettingsOpen(true)}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-panel text-xl"
          aria-label="Pengaturan"
        >
          ⚙️
        </button>
      </div>
    </header>
  );
}
