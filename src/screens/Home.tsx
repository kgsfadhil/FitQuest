import { useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import Header from '../components/Header';
import NumberSheet, { type NumberField } from '../components/NumberSheet';
import { db, updateDay } from '../lib/db';
import { useUI } from '../lib/store';
import { addDays, diffDays, formatDateLong } from '../lib/dates';
import { describePart, getPlanForDate, type DayPlan } from '../lib/plan';
import { summarizeDay, WATER_GLASS_ML, type Mission, type MissionId } from '../lib/missions';
import { emptyDayLog, type DayLog, type StoredProfile } from '../lib/types';
import { EXERCISES, PROGRAM_DAYS } from '../data/program';
import { fmtNum } from '../lib/format';
import { resolveExercise, swapsFor, type Swaps } from '../lib/workout';
import ExerciseAnim from '../components/ExerciseAnim';
import HeroCard from '../components/HeroCard';
import { useGame } from '../lib/GameContext';
import { importFromClipboard } from '../lib/useShortcutImport';
import { RAPID_LOSS_MESSAGE } from '../lib/progress';
import { centerOf, useCelebrate } from '../lib/celebrate';

const MAX_BACKFILL_DAYS = 2;

function RapidLossBanner() {
  const { rapidLossKg } = useGame();
  if (rapidLossKg == null) return null;
  return (
    <div className="mb-3 rounded-2xl border border-amber/40 bg-amber/10 p-4 text-sm text-amber">
      <div className="mb-1 font-bold">⚠️ Pelan-pelan saja</div>
      {RAPID_LOSS_MESSAGE}
    </div>
  );
}

export default function Home({ profile }: { profile: StoredProfile }) {
  const { today, selectedDate, setSelectedDate } = useUI();
  const log = useLiveQuery(() => db.days.get(selectedDate), [selectedDate]) ?? emptyDayLog(selectedDate);
  const plan = getPlanForDate(profile.startDate, selectedDate);

  const back = diffDays(selectedDate, today);
  const canPrev = back < MAX_BACKFILL_DAYS && !!getPlanForDate(profile.startDate, addDays(selectedDate, -1));
  const canNext = back > 0;

  const subtitle = !plan
    ? formatDateLong(selectedDate)
    : plan.cycle === 1
      ? `Hari ke-${plan.programDay} dari ${PROGRAM_DAYS}`
      : `Siklus ${plan.cycle} · hari ke-${plan.programDay}`;

  return (
    <div className="pb-6">
      <Header title="Misi" subtitle={subtitle} />

      <div className="px-4">
        <HeroCard
          name={profile.characterName}
          daily={
            plan
              ? (() => {
                  const s = summarizeDay(plan, log, profile);
                  return { label: back === 0 ? 'Hari ini' : formatDateShortLabel(back), xp: s.xp, maxXp: s.maxXp, done: s.doneCount, total: s.total, perfect: s.perfect };
                })()
              : undefined
          }
        />

        <RapidLossBanner />

        <div className="mb-3 flex items-center justify-between rounded-2xl bg-panel px-1 py-1">
          <button
            disabled={!canPrev}
            onClick={() => setSelectedDate(addDays(selectedDate, -1))}
            className="h-11 w-11 rounded-xl text-xl disabled:opacity-20"
            aria-label="Hari sebelumnya"
          >
            ‹
          </button>
          <div className="text-center">
            <div className="text-sm font-semibold text-white">
              {back === 0 ? 'Hari ini' : back === 1 ? 'Kemarin' : `${back} hari lalu`}
            </div>
            <div className="text-xs text-gray-400">{formatDateLong(selectedDate)}</div>
          </div>
          <button
            disabled={!canNext}
            onClick={() => setSelectedDate(addDays(selectedDate, 1))}
            className="h-11 w-11 rounded-xl text-xl disabled:opacity-20"
            aria-label="Hari berikutnya"
          >
            ›
          </button>
        </div>

        {!plan ? (
          <NotStarted startDate={profile.startDate} today={today} />
        ) : (
          <DayView plan={plan} log={log} profile={profile} />
        )}

        <button
          onClick={() => void importFromClipboard()}
          className="mt-4 min-h-11 w-full rounded-2xl border border-dashed border-line text-sm font-semibold text-gray-400"
        >
          📋 Tempel dari Shortcuts
        </button>
      </div>
    </div>
  );
}

const formatDateShortLabel = (back: number) => (back === 1 ? 'Kemarin' : `${back} hari lalu`);

function NotStarted({ startDate, today }: { startDate: string; today: string }) {
  const n = diffDays(today, startDate);
  return (
    <div className="rounded-3xl bg-panel p-6 text-center glow">
      <div className="text-5xl">⏳</div>
      <h2 className="mt-3 text-xl font-bold text-white">Program mulai {n} hari lagi</h2>
      <p className="mt-1 text-sm text-gray-400">{formatDateLong(startDate)}. Siapkan sepatu dan botol minummu!</p>
    </div>
  );
}

function DayView({ plan, log, profile }: { plan: DayPlan; log: DayLog; profile: StoredProfile }) {
  const summary = summarizeDay(plan, log, profile);
  const [sheet, setSheet] = useState<{ id: MissionId; field: NumberField } | null>(null);
  const setTab = useUI((s) => s.setTab);
  const celebrate = useCelebrate((s) => s.celebrate);
  const tapPos = useRef<{ x: number; y: number } | undefined>(undefined);

  const open = (m: Mission) => {
    const fields: Partial<Record<MissionId, NumberField>> = {
      steps: { title: 'Langkah hari ini', unit: 'langkah', hint: `Target ${fmtNum(plan.stepTarget)}`, initial: log.steps, min: 0, max: 100_000, decimal: false },
      protein: { title: 'Protein hari ini', unit: 'g', hint: `Target ${profile.proteinG} g`, initial: log.proteinG, min: 0, max: 500, decimal: false },
      kcal: { title: 'Kalori hari ini', unit: 'kkal', hint: `Rentang ${fmtNum(profile.kcalMin)}–${fmtNum(profile.kcalMax)} kkal`, initial: log.kcal, min: 0, max: 8000, decimal: false },
      sleep: { title: 'Tidur semalam', unit: 'jam', hint: `Minimal ${profile.sleepMinH} jam`, initial: log.sleepH, min: 0, max: 24, decimal: true },
      weigh: { title: 'Berat pagi ini', unit: 'kg', hint: 'Setelah bangun & ke toilet, sebelum makan', initial: log.weightKg, min: 30, max: 250, decimal: true },
      waist: { title: 'Lingkar pinggang', unit: 'cm', hint: 'Sejajar pusar, perut rileks', initial: log.waistCm, min: 40, max: 200, decimal: true },
    };
    const field = fields[m.id];
    if (field) setSheet({ id: m.id, field });
  };

  const toggle = async (m: Mission) => {
    if (m.id === 'main') {
      if (!plan.isRest) return setTab('latihan'); // misi latihan diselesaikan di Mode Latihan
      await updateDay(plan.date, { mainMissionDone: !log.mainMissionDone });
    }
    if (m.id === 'noSugar') await updateDay(plan.date, { noSugaryDrink: !log.noSugaryDrink });
    if (!m.done) celebrate(m.baseXp, tapPos.current);
  };

  const keyFor: Partial<Record<MissionId, keyof DayLog>> = {
    steps: 'steps',
    protein: 'proteinG',
    kcal: 'kcal',
    sleep: 'sleepH',
    weigh: 'weightKg',
    waist: 'waistCm',
  };

  return (
    <>
      <PlanCard plan={plan} swaps={swapsFor(profile)} />

      <h2 className="mt-5 mb-2 px-1 text-sm font-bold uppercase tracking-wider text-gray-400">Misi</h2>
      <ul className="space-y-2">
        {summary.missions.map((m) =>
          m.kind === 'water' ? (
            <WaterRow key={m.id} mission={m} log={log} glasses={Math.round(profile.waterMl / WATER_GLASS_ML)} date={plan.date} />
          ) : (
            <MissionRow
              key={m.id}
              mission={m}
              onTap={(el) => {
                tapPos.current = centerOf(el);
                if (m.kind === 'check') void toggle(m);
                else open(m);
              }}
            />
          ),
        )}
      </ul>

      {sheet && (
        <NumberSheet
          field={sheet.field}
          onClose={() => setSheet(null)}
          onSave={async (v) => {
            const key = keyFor[sheet.id]!;
            const m = summary.missions.find((x) => x.id === sheet.id)!;
            const after = summarizeDay(plan, { ...log, [key]: v }, profile).missions.find((x) => x.id === sheet.id)!;
            await updateDay(plan.date, { [key]: v } as Partial<DayLog>);
            setSheet(null);
            if (!m.done && after.done) celebrate(after.earnedXp, tapPos.current);
          }}
        />
      )}
    </>
  );
}

function PlanCard({ plan, swaps }: { plan: DayPlan; swaps: Swaps }) {
  const [open, setOpen] = useState(false);
  const setTab = useUI((s) => s.setTab);
  return (
    <div className="rounded-3xl border border-line bg-panel2 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-pink">Rencana latihan</div>
          <h3 className="mt-0.5 text-lg font-bold text-white">{plan.isRest ? 'Hari Rest 🌿' : plan.title}</h3>
          <ul className="mt-1 space-y-0.5 text-sm text-gray-300">
            {plan.parts.map((p, i) => (
              <li key={i}>• {describePart(p)}</li>
            ))}
          </ul>
          {plan.special && <p className="mt-2 inline-block rounded-full bg-amber/15 px-2.5 py-0.5 text-xs font-semibold text-amber">📌 {plan.special}</p>}
        </div>
        {!plan.isRest && (
          <button onClick={() => setTab('latihan')} className="min-h-11 shrink-0 rounded-2xl bg-pink px-4 font-bold text-bg">
            Mulai
          </button>
        )}
      </div>
      <button onClick={() => setOpen(!open)} className="mt-2 min-h-11 text-sm font-semibold text-neon">
        {open ? 'Sembunyikan gerakan ▲' : 'Lihat gerakan ▼'}
      </button>
      {open && (
        <div className="mt-1 space-y-3">
          {plan.parts.map((p, i) => (
            <div key={i}>
              <div className="text-xs font-bold text-gray-400">{p.code}</div>
              <ul className="mt-1 divide-y divide-line rounded-xl bg-bg/60">
                {EXERCISES[p.code].map((slot) => resolveExercise(slot, swaps)).map((e) => (
                  <li key={e.name} className="flex items-center gap-3 px-2 py-2">
                    <ExerciseAnim name={e.name} still className="h-12 w-16 shrink-0 rounded-lg bg-panel" />
                    <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2 text-sm">
                      <span className="font-semibold text-white">{e.name}</span>
                      <span className="shrink-0 text-gray-400">{e.sets ? `${e.sets} × ${e.reps}` : e.reps}</span>
                    </div>
                    {e.tips && <p className="text-xs text-gray-500">{e.tips}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Check({ done }: { done: boolean }) {
  return (
    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-black transition ${
        done ? 'animate-pop border-lime bg-lime text-bg' : 'border-line text-transparent'
      }`}
    >
      ✓
    </span>
  );
}

function XpBadge({ m }: { m: Mission }) {
  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${m.done ? 'bg-lime/15 text-lime' : 'bg-bg text-gray-400'}`}>
      +{m.done ? m.earnedXp : m.baseXp} XP
    </span>
  );
}

function MissionRow({ mission: m, onTap }: { mission: Mission; onTap: (el: Element) => void }) {
  return (
    <li>
      <button onClick={(e) => onTap(e.currentTarget)} className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-panel px-3 py-2.5 text-left active:bg-panel2">
        <Check done={m.done} />
        <div className="min-w-0 flex-1">
          <div className={`font-semibold ${m.done ? 'text-gray-300' : 'text-white'}`}>{m.title}</div>
          <div className="text-xs text-gray-400">
            {m.valueLabel ? <span className="font-semibold text-neon">{m.valueLabel}</span> : m.hint}
            {m.kind === 'number' && <span className="text-gray-600"> · ketuk untuk isi</span>}
          </div>
          {m.warning && <div className="mt-1 text-xs text-amber">💛 {m.warning}</div>}
        </div>
        <XpBadge m={m} />
      </button>
    </li>
  );
}

function WaterRow({ mission: m, log, glasses, date }: { mission: Mission; log: DayLog; glasses: number; date: string }) {
  const filled = Math.round(log.waterMl / WATER_GLASS_ML);
  const celebrate = useCelebrate((s) => s.celebrate);
  const tap = async (i: number, el: Element) => {
    // Ketuk gelas berikutnya untuk +250 ml; ketuk gelas terakhir yang terisi untuk membatalkan
    const next = i < filled ? (i === filled - 1 ? filled - 1 : filled) : filled + 1;
    const ml = Math.min(next, glasses) * WATER_GLASS_ML;
    await updateDay(date, { waterMl: ml });
    if (!m.done && next >= glasses) celebrate(m.baseXp, centerOf(el));
  };
  return (
    <li className="rounded-2xl bg-panel px-3 py-2.5">
      <div className="flex items-center gap-3">
        <Check done={m.done} />
        <div className="min-w-0 flex-1">
          <div className={`font-semibold ${m.done ? 'text-gray-300' : 'text-white'}`}>{m.title}</div>
          <div className="text-xs text-gray-400">
            <span className="font-semibold text-neon">{m.valueLabel}</span> · {m.hint}
          </div>
        </div>
        <XpBadge m={m} />
      </div>
      <div className="mt-2 grid grid-cols-10 gap-0.5">
        {Array.from({ length: glasses }, (_, i) => (
          <button
            key={i}
            onClick={(e) => tap(i, e.currentTarget)}
            className={`flex h-11 items-center justify-center rounded-lg text-xl transition ${i < filled ? 'bg-neon/20' : 'bg-bg opacity-40 grayscale'}`}
            aria-label={`Gelas ${i + 1}`}
          >
            🥛
          </button>
        ))}
      </div>
    </li>
  );
}
