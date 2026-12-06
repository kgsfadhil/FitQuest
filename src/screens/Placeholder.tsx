import Header from '../components/Header';

export default function Placeholder({ title, phase, icon, text }: { title: string; phase: number; icon: string; text: string }) {
  return (
    <div>
      <Header title={title} />
      <div className="mx-4 mt-6 rounded-3xl bg-panel p-8 text-center">
        <div className="text-6xl">{icon}</div>
        <h2 className="mt-4 text-lg font-bold text-white">Segera hadir</h2>
        <p className="mt-1 text-sm text-gray-400">{text}</p>
        <p className="mt-3 inline-block rounded-full bg-neon/15 px-3 py-1 text-xs font-semibold text-neon">Fase {phase}</p>
      </div>
    </div>
  );
}
