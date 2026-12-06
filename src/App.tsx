import { lazy, Suspense, useEffect, useState } from 'react';
import BrowserImportNotice from './components/BrowserImportNotice';
import { isStandalone } from './lib/pwa';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, requestPersistence } from './lib/db';
import { useUI } from './lib/store';
import Onboarding from './screens/Onboarding';
import Home from './screens/Home';
import Settings from './screens/Settings';
import TabBar from './components/TabBar';
import Toast from './components/Toast';
import Workout from './screens/Workout';
import TimerEngine from './components/TimerEngine';
import RestTimerBar from './components/RestTimerBar';
import CharacterScreen from './screens/CharacterScreen';
import Celebrations from './components/Celebrations';
import FloatLayer from './components/FloatLayer';
import { GameProvider } from './lib/GameContext';
import { useShortcutImport } from './lib/useShortcutImport';

// URL import dibuka di Safari biasa (bukan app home screen) → datanya tidak sampai ke app.
const BROWSER_IMPORT_URL =
  window.location.hash.startsWith('#/import') && !isStandalone() && /iPhone|iPad/.test(navigator.userAgent) ? window.location.href : null;

const Progress = lazy(() => import('./screens/Progress'));

export default function App() {
  const profile = useLiveQuery(() => db.profile.get('me').then((p) => p ?? null), []);
  const { tab, settingsOpen, refreshToday } = useUI();
  useShortcutImport();
  const [browserImport, setBrowserImport] = useState(BROWSER_IMPORT_URL);

  useEffect(() => {
    requestPersistence();
    const onVis = () => document.visibilityState === 'visible' && refreshToday();
    document.addEventListener('visibilitychange', onVis);
    const t = setInterval(refreshToday, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      clearInterval(t);
    };
  }, [refreshToday]);

  if (browserImport) return <BrowserImportNotice url={browserImport} onClose={() => setBrowserImport(null)} />;
  if (profile === undefined) return <div className="h-full" />; // memuat
  if (!profile?.onboardedAt) return <Onboarding />;

  return (
    <GameProvider profile={profile}>
    <div className="flex h-full flex-col">
      <main className="flex-1 overflow-y-auto pl-safe pr-safe">
        {tab === 'misi' && <Home profile={profile} />}
        {tab === 'latihan' && <Workout profile={profile} />}
        {tab === 'progres' && (
          <Suspense fallback={<div className="p-8 text-center text-gray-500">Memuat grafik…</div>}>
            <Progress profile={profile} />
          </Suspense>
        )}
        {tab === 'karakter' && <CharacterScreen profile={profile} />}
      </main>
      <RestTimerBar />
      <TabBar />
      {settingsOpen && <Settings profile={profile} />}
      <Toast />
      <TimerEngine />
      <FloatLayer />
      <Celebrations profile={profile} />
    </div>
    </GameProvider>
  );
}
