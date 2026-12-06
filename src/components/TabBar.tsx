import { useUI, type Tab } from '../lib/store';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'misi', label: 'Misi', icon: '🎯' },
  { id: 'latihan', label: 'Latihan', icon: '🏋️' },
  { id: 'progres', label: 'Progres', icon: '📈' },
  { id: 'karakter', label: 'Karakter', icon: '🦸' },
];

export default function TabBar() {
  const { tab, setTab } = useUI();
  return (
    <nav className="border-t border-line bg-panel/95 backdrop-blur pb-safe pl-safe pr-safe">
      <div className="grid grid-cols-4">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${
                active ? 'text-neon' : 'text-gray-500'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <span className={`text-xl ${active ? '' : 'grayscale opacity-70'}`}>{t.icon}</span>
              {t.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
