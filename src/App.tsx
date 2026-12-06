import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, requestPersistence } from './lib/db';
import { useUI } from './lib/store';
import Onboarding from './screens/Onboarding';
import Home from './screens/Home';
import Placeholder from './screens/Placeholder';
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

export default function App() {
  const profile = useLiveQuery(() => db.profile.get('me').then((p) => p ?? null), []);
  const { tab, settingsOpen, refreshToday } = useUI();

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

  if (profile === undefined) return <div className="h-full" />; // memuat
  if (!profile?.onboardedAt) return <Onboarding />;

  return (
    <GameProvider profile={profile}>
    <div className="flex h-full flex-col">
      <main className="flex-1 overflow-y-auto pl-safe pr-safe">
        {tab === 'misi' && <Home profile={profile} />}
        {tab === 'latihan' && <Workout profile={profile} />}
        {tab === 'progres' && <Placeholder title="Progres" phase={4} icon="📈" text="Grafik berat, pinggang, langkah, dan kalender 30 hari." />}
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
