import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import Header from '../components/Header';
import Sheet from '../components/Sheet';
import { db, saveProfile, lastSetsBefore, syncMainMission, updateDay, upsertSet } from '../lib/db';
import { useUI } from '../lib/store';
import { diffDays, formatDateLong, formatDateShort } from '../lib/dates';
import { describePart, getPlanForDate, type DayPlan } from '../lib/plan';
import { emptyDayLog, type DayLog, type SetLog, type StoredProfile } from '../lib/types';
import { EXERCISES, LIFT_SESSIONS, type Exercise, type SessionCode, type SessionPart } from '../data/program';
import {
  exerciseComplete,
  fmtClock,
  hiitState,
  HIIT_ROUNDS,
  HIIT_TOTAL_SEC,
  isLiftPart,
  nextPhaseStart,
  parseTarget,
  resolveExercise,
  swapsFor,
  EXTRA_CHOICES,
  extraPart,
  type TrainAt,
  type ResolvedExercise,
  type Swaps,
  partComplete,
  progressionText,
  setsFor,
  shouldIncreaseWeight,
  summarizeSession,
} from '../lib/workout';
import { elapsedMs, useTimers, watchKey } from '../lib/timers';
import { useNow } from '../lib/useNow';
import { fmtNum, parseDecimal } from '../lib/format';
import { unlockAudio } from '../lib/audio';
import SwapSheet from '../components/SwapSheet';
import ExerciseAnim from '../components/ExerciseAnim';
import { centerOf, useCelebrate } from '../lib/celebrate';

type LiftCode = SetLog['session'];

export default function Workout({ profile }: { profile: StoredProfile }) {
  const { today, selectedDate: date } = useUI();
  const plan = getPlanForDate(profile.startDate, date);
  const back = diffDays(date, today);
  const dayLabel = back === 0 ? 'Hari ini' : back === 1 ? 'Kemarin' : `${back} hari lalu`;

  return (
    <div className="pb-6">
      <Header title="Latihan" subtitle={`${dayLabel} · ${formatDateLong(date)}`} />
      <div className="px-4">
        {plan && !plan.isRest && <TrainAtToggle value={profile.trainAt ?? 'gym'} />}
        {!plan ? (
          <Card>
            <p className="text-center text-gray-300">Program belum mulai. Sampai jumpa {formatDateLong(profile.startDate)}!</p>
          </Card>
        ) : plan.isRest ? (
          <>
            <RestDay plan={plan} />
            <Session plan={plan} swaps={swapsFor(profile)} extrasOnly />
          </>
        ) : (
          <Session plan={plan} swaps={swapsFor(profile)} />
        )}
      </div>
    </div>
  );
}

function TrainAtToggle({ value }: { value: TrainAt }) {
  const showToast = useUI((s) => s.showToast);
  const set = async (v: TrainAt) => {
    if (v === value) return;
    await saveProfile({ trainAt: v });
    showToast(v === 'home' ? '🏠 Mode Rumah: gerakan diganti versi tanpa alat' : '🏋️ Mode Gym');
  };
  return (
    <div className="mb-3">
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-panel p-1">
        {(
          [
            ['gym', '🏋️ Gym'],
            ['home', '🏠 Rumah'],
          ] as const
        ).map(([v, label]) => (
          <button
            key={v}
            onClick={() => set(v)}
            className={`min-h-11 rounded-xl text-sm font-bold ${value === v ? 'bg-neon text-bg' : 'text-gray-400'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {value === 'home' && (
        <p className="mt-1.5 px-1 text-xs text-gray-400">Tanpa alat atau pakai barang rumah: ransel isi buku, botol air, galon, kursi, handuk.</p>
      )}
    </div>
  );
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-panel p-4 ${className}`}>{children}</div>;
}

function RestDay({ plan }: { plan: DayPlan }) {
  const log = useLiveQuery(() => db.days.get(plan.date), [plan.date]) ?? emptyDayLog(plan.date);
  const celebrate = useCelebrate((s) => s.celebrate);
  return (
    <Card className="text-center">
      <ExerciseAnim name={EXERCISES.REST[0].name} className="mx-auto h-32 w-full rounded-xl bg-bg" />
      <h2 className="mt-3 text-xl font-bold text-white">Hari Rest 🌿</h2>
      <p className="mt-1 text-sm text-gray-400">Otot tumbuh saat istirahat. Misi hari ini: jalan santai 20 menit + peregangan 10 menit.</p>
      <button
        onClick={async (e) => {
          const pos = centerOf(e.currentTarget);
          await updateDay(plan.date, { mainMissionDone: !log.mainMissionDone });
          if (!log.mainMissionDone) celebrate(30, pos);
        }}
        className={`mt-4 min-h-12 w-full rounded-2xl font-bold ${log.mainMissionDone ? 'bg-lime/15 text-lime' : 'bg-lime text-bg'}`}
      >
        {log.mainMissionDone ? '✓ Sudah jalan santai & peregangan' : 'Tandai selesai'}
      </button>
    </Card>
  );
}

function Session({ plan, swaps, extrasOnly = false }: { plan: DayPlan; swaps: Swaps; extrasOnly?: boolean }) {
  const date = plan.date;
  const celebrate = useCelebrate((s) => s.celebrate);
  const log = useLiveQuery(() => db.days.get(date).then((d) => d ?? emptyDayLog(date)), [date]);
  const sets = useLiveQuery(() => db.sets.where('date').equals(date).toArray(), [date]);
  const extras = useMemo(() => log?.extraParts ?? [], [log]);
  // Bagian yang tampil: jadwal (kecuali hari rest) + sesi tambahan
  const parts = useMemo(
    () => [
      ...(extrasOnly ? [] : plan.parts.map((p) => ({ p, extra: false }))),
      ...extras.map((c) => ({ p: extraPart(c), extra: true })),
    ],
    [plan, extras, extrasOnly],
  );
  const exerciseNames = useMemo(
    () => [...new Set(parts.map((x) => x.p).filter(isLiftPart).flatMap((p) => EXERCISES[p.code].map((e) => resolveExercise(e, swaps).name)))],
    [parts, swaps],
  );
  const last = useLiveQuery(
    async () => Object.fromEntries(await Promise.all(exerciseNames.map(async (n) => [n, await lastSetsBefore(n, date)] as const))),
    [date, exerciseNames.join('|')],
  );
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [openKey, setOpenKey] = useState<string | null | undefined>(undefined);
  const [addOpen, setAddOpen] = useState(false);

  if (!log || !sets || !last) return null;
  const partsDone = log.partsDone ?? [];

  // Gerakan yang terbuka: default gerakan pertama yang belum selesai
  const allEx = parts.map((x) => x.p).filter(isLiftPart).flatMap((p) => EXERCISES[p.code].map((ex) => ({ p, ex, key: `${p.code}:${ex.name}` })));
  const firstIncomplete = allEx.find(({ p, ex }) => !exerciseComplete(ex, p.code, sets))?.key ?? null;
  const currentOpen = openKey === undefined ? firstIncomplete : openKey;

  const afterChange = async () => {
    if (await syncMainMission(plan)) {
      celebrate(50);
      setSummaryOpen(true);
    }
  };

  const togglePart = async (code: SessionCode, done: boolean) => {
    const next = done ? [...new Set([...partsDone, code])] : partsDone.filter((c) => c !== code);
    await updateDay(date, { partsDone: next });
    await afterChange();
  };

  const onExerciseDone = (key: string) => {
    const idx = allEx.findIndex((e) => e.key === key);
    const next = allEx.slice(idx + 1).find(({ p, ex }) => !exerciseComplete(ex, p.code, sets));
    setOpenKey(next?.key ?? null);
  };

  const addExtra = async (code: SessionCode) => {
    await updateDay(date, { extraParts: [...new Set([...extras, code])] });
    setAddOpen(false);
    if (LIFT_SESSIONS.includes(code)) setOpenKey(`${code}:${EXERCISES[code][0].name}`);
  };

  const removeExtra = async (code: SessionCode) => {
    await updateDay(date, { extraParts: extras.filter((c) => c !== code), partsDone: partsDone.filter((c) => c !== code || plan.parts.some((p) => p.code === c)) });
  };

  const finishSession = () => {
    const { watches, pauseWatch, clearRest } = useTimers.getState();
    parts.map((x) => x.p).forEach((p) => watches[watchKey(date, p.code)] && pauseWatch(watchKey(date, p.code)));
    clearRest();
    setSummaryOpen(true);
  };

  const effectivePlan: DayPlan = { ...plan, parts: parts.map((x) => x.p) };
  const taken = new Set([...plan.parts.map((p) => p.code), ...extras]);

  return (
    <>
      {!extrasOnly && (
      <div className="mb-3 rounded-3xl border border-line bg-panel2 p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-pink">Hari ke-{plan.programDay}</div>
        <h2 className="text-xl font-bold text-white">{plan.title}</h2>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {plan.parts.map((p, i) => {
            const done = partComplete(p, sets, partsDone);
            return (
              <span key={i} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${done ? 'bg-lime/15 text-lime' : 'bg-bg text-gray-300'}`}>
                {done ? '✓ ' : ''}
                {describePart(p)}
              </span>
            );
          })}
        </div>
        {log.mainMissionDone && <p className="mt-2 text-sm font-semibold text-lime">🏆 Misi utama selesai (+50 XP)</p>}
      </div>
      )}

      {parts.map(({ p, extra }, i) => (
        <section key={i} className="mb-4">
          {extra && (
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="rounded-full bg-amber/15 px-2.5 py-1 text-xs font-bold text-amber">➕ Sesi tambahan: {describePart(p)}</span>
              {!partHasProgress(p, sets, partsDone) && (
                <button onClick={() => removeExtra(p.code)} className="min-h-11 px-2 text-xs font-semibold text-gray-500">
                  Hapus
                </button>
              )}
            </div>
          )}
          {isLiftPart(p) ? (
            <>
              {!extra && <h3 className="mb-2 px-1 text-sm font-bold uppercase tracking-wider text-gray-400">Sesi {p.code}</h3>}
              <div className="space-y-2">
                {EXERCISES[p.code].map((ex) => {
                  const key = `${p.code}:${ex.name}`;
                  return (
                    <ExerciseCard
                      key={key}
                      slotEx={ex}
                      ex={resolveExercise(ex, swaps)}
                      swaps={swaps}
                      session={p.code as LiftCode}
                      date={date}
                      sets={setsFor(sets, p.code, ex.name)}
                      last={last[resolveExercise(ex, swaps).name] ?? []}
                      open={currentOpen === key}
                      onToggle={() => setOpenKey(currentOpen === key ? null : key)}
                      onChanged={afterChange}
                      onExerciseDone={() => onExerciseDone(key)}
                    />
                  );
                })}
              </div>
            </>
          ) : p.code === 'CARDIO' ? (
            <CardioCard part={p} date={date} swaps={swaps} done={partsDone.includes('CARDIO')} onDone={(d) => togglePart('CARDIO', d)} />
          ) : p.code === 'HIIT' ? (
            <HiitCard date={date} swaps={swaps} done={partsDone.includes('HIIT')} onDone={(d) => togglePart('HIIT', d)} />
          ) : (
            <BebasCard done={partsDone.includes('BEBAS')} onDone={(d) => togglePart('BEBAS', d)} />
          )}
        </section>
      ))}

 <button
        onClick={() => setAddOpen(true)}
        className={`min-h-12 w-full rounded-2xl border border-dashed border-line text-sm font-semibold text-gray-300 ${extrasOnly ? 'mt-3' : 'mb-3'}`}
      >
        ➕ Tambah sesi latihan (di luar jadwal)
      </button>

      {parts.length > 0 && (
        <button onClick={finishSession} className="mt-2 min-h-14 w-full rounded-2xl bg-neon text-lg font-extrabold text-bg glow">
          Selesaikan Sesi
        </button>
      )}

      {addOpen && (
        <Sheet onClose={() => setAddOpen(false)}>
          <h2 className="text-lg font-bold text-white">Tambah sesi latihan</h2>
          <p className="mt-0.5 text-sm text-gray-400">
            {plan.isRest
              ? 'Hari ini jadwal rest. Latihan tetap bisa dicatat untuk riwayat, tapi tidak dapat XP. Istirahat juga bagian dari latihan 🌿'
              : 'Latihan di luar jadwal? Catat di sini. Satu sesi beban tambahan yang lengkap juga dihitung sebagai misi utama hari ini.'}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {EXTRA_CHOICES.filter((c) => !taken.has(c)).map((c) => (
              <button key={c} onClick={() => addExtra(c)} className="min-h-16 rounded-2xl bg-bg px-3 py-2 text-left">
                <div className="font-bold text-white">{c === 'BEBAS' ? 'Olahraga bebas' : c === 'CARDIO' ? 'Cardio' : `Sesi ${c}`}</div>
                <div className="text-xs text-gray-400">{EXTRA_DESC[c]}</div>
              </button>
            ))}
          </div>
        </Sheet>
      )}

      {summaryOpen && <SummarySheet plan={effectivePlan} sets={sets} log={log} swaps={swaps} onClose={() => setSummaryOpen(false)} />}
    </>
  );
}

const EXTRA_DESC: Partial<Record<SessionCode, string>> = {
  FBA: 'Full body A · squat, pulldown, bench',
  FBB: 'Full body B · leg press, incline, row',
  FBC: 'Full body C · pull-up, hip thrust',
  UPPER: 'Badan atas · dada, punggung, bahu, lengan',
  LOWER: 'Badan bawah · squat, RDL, leg curl',
  CORE: 'Perut · plank, dead bug',
  CARDIO: 'Lari, jalan cepat, sepeda (30 menit)',
  HIIT: 'Interval 8 putaran',
  BEBAS: 'Renang, futsal, badminton, dll.',
};

/** Ada set yang sudah dicentang atau bagian sudah ditandai selesai. */
function partHasProgress(p: SessionPart, sets: SetLog[], partsDone: string[]): boolean {
  if (isLiftPart(p)) return sets.some((s) => s.session === p.code && s.done);
  return partsDone.includes(p.code);
}

// ---------- Gerakan beban ----------

function ExerciseCard(props: {
  slotEx: Exercise;
  ex: ResolvedExercise;
  swaps: Swaps;
  session: LiftCode;
  date: string;
  sets: SetLog[];
  last: SetLog[];
  open: boolean;
  onToggle: () => void;
  onChanged: () => Promise<void>;
  onExerciseDone: () => void;
}) {
  const { slotEx, ex, swaps, session, date, sets, last, open, onToggle } = props;
  const [swapOpen, setSwapOpen] = useState(false);
  const n = ex.sets ?? 0;
  const doneCount = sets.filter((s) => s.done && s.setIndex < n).length;
  const complete = doneCount >= n;
  const target = parseTarget(ex.reps);
  const suggest = shouldIncreaseWeight(slotEx, session, sets, swaps);
  const lastTop = last.length ? last.reduce((a, b) => ((b.weightKg ?? 0) > (a.weightKg ?? 0) ? b : a)) : null;

  return (
    <div className={`overflow-hidden rounded-2xl bg-panel ${open ? 'ring-1 ring-neon/40' : ''}`}>
      <button onClick={onToggle} className="flex min-h-14 w-full items-center gap-3 px-3 py-2.5 text-left">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-black ${
            complete ? 'border-lime bg-lime text-bg' : 'border-line text-gray-400'
          }`}
        >
          {complete ? '✓' : `${doneCount}/${n}`}
        </span>
        <div className="min-w-0 flex-1">
          <div className={`font-semibold ${complete ? 'text-gray-300' : 'text-white'}`}>{ex.name}</div>
          <div className="text-xs text-gray-400">
            {n} × {ex.reps} · istirahat {ex.restSec} dtk
          </div>
          {ex.swapped && <div className="text-[11px] text-amber">🔄 pengganti {slotEx.name}</div>}
        </div>
        <span className="text-gray-500">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="border-t border-line px-3 pt-2 pb-3">
          <ExerciseAnim name={ex.name} className="mb-2 h-44 w-full rounded-xl bg-bg" />
          {ex.tips && <p className="mb-2 text-sm text-gray-300">💡 {ex.tips}</p>}
          <button onClick={() => setSwapOpen(true)} className="mb-2 min-h-11 rounded-xl bg-bg px-3 text-sm font-semibold text-amber">
            🔄 Alat tidak ada? Ganti gerakan
          </button>
          {lastTop && (
            <p className="mb-2 text-xs text-gray-500">
              Terakhir ({formatDateShort(lastTop.date)}): {last.map((s) => `${s.weightKg != null ? `${fmtNum(s.weightKg)} kg × ` : ''}${s.reps ?? '–'}`).join(', ')}
            </p>
          )}
          <div className="grid grid-cols-[2.5rem_1fr_1fr_3rem] items-center gap-2 px-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            <span>Set</span>
            <span>{ex.bodyweight ? 'Beban (opsional)' : 'Beban (kg)'}</span>
            <span>{target.unit === 'reps' ? 'Repetisi' : target.unit === 'dtk' ? 'Detik' : 'Meter'}</span>
            <span />
          </div>
          <div className="space-y-1.5">
            {Array.from({ length: n }, (_, i) => (
              <SetRow
                key={`${date}:${ex.name}:${i}`}
                index={i}
                {...props}
                saved={sets.find((s) => s.setIndex === i)}
                prev={last.find((s) => s.setIndex === i) ?? last[last.length - 1]}
                carry={sets.find((s) => s.setIndex === i - 1 && s.done)}
                isLastSet={i === n - 1}
                othersDone={sets.filter((s) => s.done && s.setIndex !== i && s.setIndex < n).length === n - 1}
              />
            ))}
          </div>
          {suggest && <p className="mt-3 rounded-xl bg-lime/10 px-3 py-2 text-sm font-semibold text-lime">📈 {progressionText(ex)}</p>}
        </div>
      )}
      {swapOpen && <SwapSheet slot={slotEx} swaps={swaps} onClose={() => setSwapOpen(false)} />}
    </div>
  );
}

function SetRow({
  index,
  ex,
  session,
  date,
  saved,
  prev,
  carry,
  isLastSet,
  othersDone,
  onChanged,
  onExerciseDone,
}: {
  index: number;
  ex: ResolvedExercise;
  session: LiftCode;
  date: string;
  saved?: SetLog;
  prev?: SetLog;
  /** Set sebelumnya di sesi ini: bebannya dipakai kalau kolom beban masih kosong. */
  carry?: SetLog;
  isLastSet: boolean;
  othersDone: boolean;
  onChanged: () => Promise<void>;
  onExerciseDone: () => void;
}) {
  const target = parseTarget(ex.reps);
  const init = saved ?? prev;
  const [w, setW] = useState(init?.weightKg != null ? String(init.weightKg).replace('.', ',') : '');
  const [r, setR] = useState(init?.reps != null ? String(init.reps) : '');
  const done = !!saved?.done;
  const startRest = useTimers((s) => s.startRest);

  const values = () => {
    const weightKg = parseDecimal(w) ?? carry?.weightKg;
    const reps = parseDecimal(r) ?? carry?.reps;
    return {
      weightKg: weightKg != null && weightKg >= 0 && weightKg <= 500 ? Math.round(weightKg * 10) / 10 : undefined,
      reps: reps != null && reps >= 0 && reps <= 1000 ? Math.round(reps) : target.low,
    };
  };

  const persist = async (doneNext: boolean) => {
    // Set yang sudah dicentang tetap atas nama gerakan yang dipakai saat itu
    const exercise = saved?.done ? saved.exercise : ex.name;
    await upsertSet({ date, session, exercise, slot: ex.slot, setIndex: index, done: doneNext, ...values() });
  };

  const toggle = async () => {
    unlockAudio();
    const next = !done;
    if (next) {
      const v = values();
      if (!w && v.weightKg != null) setW(String(v.weightKg).replace('.', ','));
      if (!r) setR(String(v.reps));
    }
    await persist(next);
    if (next) {
      if (!(isLastSet && othersDone) && ex.restSec) {
        startRest(ex.restSec, `${ex.name} · berikutnya set ${Math.min(index + 2, ex.sets ?? 1)}`);
      }
      if (othersDone) {
        onExerciseDone();
        if (ex.restSec) startRest(ex.restSec, 'Lanjut gerakan berikutnya');
      }
    }
    await onChanged();
  };

  const inputCls = `w-full min-w-0 rounded-xl bg-bg px-3 py-2.5 text-center text-lg font-bold tabular-nums outline-none ring-1 ring-line focus:ring-neon ${
    done ? 'text-gray-400' : 'text-white'
  }`;

  return (
    <div className={`grid grid-cols-[2.5rem_1fr_1fr_3rem] items-center gap-2 rounded-xl px-1 ${done ? 'bg-lime/5' : ''}`}>
      <span className="text-center font-bold text-gray-400">{index + 1}</span>
      <input
        inputMode="decimal"
        value={w}
        placeholder={carry?.weightKg != null ? String(carry.weightKg).replace('.', ',') : 'kg'}
        onChange={(e) => setW(e.target.value)}
        onBlur={() => done && persist(true)}
        className={inputCls}
        aria-label={`Beban set ${index + 1}`}
      />
      <input
        inputMode="numeric"
        pattern="[0-9]*"
        value={r}
        placeholder={String(carry?.reps ?? target.low)}
        onChange={(e) => setR(e.target.value)}
        onBlur={() => done && persist(true)}
        className={inputCls}
        aria-label={`Repetisi set ${index + 1}`}
      />
      <button
        onClick={toggle}
        className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl font-black transition ${
          done ? 'animate-pop bg-lime text-bg' : 'bg-panel2 text-gray-500 ring-1 ring-line'
        }`}
        aria-label={`Centang set ${index + 1}`}
      >
        ✓
      </button>
    </div>
  );
}

// ---------- Cardio, HIIT, Bebas ----------

function TimerButtons({
  running,
  elapsed,
  onStart,
  onPause,
  onReset,
  extra,
}: {
  running: boolean;
  elapsed: number;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  extra?: React.ReactNode;
}) {
  return (
    <div className="mt-3 flex gap-2">
      <button
        onClick={running ? onPause : onStart}
        className={`min-h-12 flex-1 rounded-2xl font-bold ${running ? 'bg-amber text-bg' : 'bg-neon text-bg'}`}
      >
        {running ? '⏸ Jeda' : elapsed > 0 ? '▶ Lanjut' : '▶ Mulai'}
      </button>
      {extra}
      {!running && elapsed > 0 && (
        <button onClick={onReset} className="min-h-12 rounded-2xl bg-bg px-4 font-semibold text-gray-300">
          Reset
        </button>
      )}
    </div>
  );
}

function DoneButton({ done, onDone, label = 'Selesai' }: { done: boolean; onDone: (d: boolean) => void; label?: string }) {
  return (
    <button
      onClick={() => onDone(!done)}
      className={`mt-2 min-h-12 w-full rounded-2xl font-bold ${done ? 'bg-lime/15 text-lime' : 'bg-lime text-bg'}`}
    >
      {done ? '✓ Selesai · ketuk untuk batal' : label}
    </button>
  );
}

function CardioCard({ part, date, swaps, done, onDone }: { part: SessionPart; date: string; swaps: Swaps; done: boolean; onDone: (d: boolean) => void }) {
  const [swapOpen, setSwapOpen] = useState(false);
  const key = watchKey(date, 'CARDIO');
  const targetSec = (part.minutes ?? 30) * 60;
  const w = useTimers((s) => s.watches[key]);
  const { startWatch, pauseWatch, resetWatch } = useTimers.getState();
  const running = w?.startedAt != null;
  const now = useNow(running);
  const sec = elapsedMs(w, now) / 1000;
  const pct = Math.min(100, (sec / targetSec) * 100);
  const ex = resolveExercise(EXERCISES.CARDIO[0], swaps);

  return (
    <Card>
      <div className="text-xs font-semibold uppercase tracking-wider text-neon">Cardio</div>
      <h3 className="text-lg font-bold text-white">{describePart(part)}</h3>
      <p className="text-sm text-gray-400">{ex.name}</p>
      <ExerciseAnim name={ex.name} className="mt-2 h-32 w-full rounded-xl bg-bg" />
      <p className="mt-1 text-sm text-gray-300">💡 {ex.tips}</p>
      <SwapLink onClick={() => setSwapOpen(true)} />
      {swapOpen && <SwapSheet slot={EXERCISES.CARDIO[0]} swaps={swaps} onClose={() => setSwapOpen(false)} />}
      <div className="mt-4 text-center">
        <div className={`text-6xl font-extrabold tabular-nums ${sec >= targetSec ? 'text-lime' : 'text-white'}`}>{fmtClock(sec)}</div>
        <div className="text-sm text-gray-400">target {fmtClock(targetSec)}</div>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-bg">
        <div className="h-full rounded-full bg-gradient-to-r from-neon to-lime" style={{ width: `${pct}%` }} />
      </div>
      {sec >= targetSec && !done && <p className="mt-2 text-center text-sm font-semibold text-lime">🎉 Target tercapai! Ketuk Selesai.</p>}
      <TimerButtons
        running={running}
        elapsed={sec}
        onStart={() => {
          unlockAudio();
          startWatch(key, 'cardio', targetSec);
        }}
        onPause={() => pauseWatch(key)}
        onReset={() => resetWatch(key)}
      />
      <DoneButton
        done={done}
        onDone={(d) => {
          if (d) pauseWatch(key);
          onDone(d);
        }}
      />
    </Card>
  );
}

const HIIT_COLORS: Record<string, string> = {
  warm: 'text-amber',
  fast: 'text-pink',
  slow: 'text-neon',
  cool: 'text-amber',
  done: 'text-lime',
};

function HiitCard({ date, swaps, done, onDone }: { date: string; swaps: Swaps; done: boolean; onDone: (d: boolean) => void }) {
  const [swapOpen, setSwapOpen] = useState(false);
  const key = watchKey(date, 'HIIT');
  const w = useTimers((s) => s.watches[key]);
  const { startWatch, pauseWatch, resetWatch, seekWatch } = useTimers.getState();
  const running = w?.startedAt != null;
  const now = useNow(running);
  const sec = Math.min(HIIT_TOTAL_SEC, elapsedMs(w, now) / 1000);
  const st = hiitState(sec);
  const ex = resolveExercise(EXERCISES.HIIT[0], swaps);
  const phasePct = st.phase.sec ? ((st.phase.sec - st.remainingSec) / st.phase.sec) * 100 : 100;

  return (
    <Card className={st.phase.kind === 'fast' && running ? 'ring-2 ring-pink' : ''}>
      <div className="text-xs font-semibold uppercase tracking-wider text-pink">HIIT</div>
      <h3 className="text-lg font-bold text-white">{ex.name}</h3>
      <ExerciseAnim name={ex.name} className="mt-2 h-32 w-full rounded-xl bg-bg" />
      <p className="text-sm text-gray-400">
        {HIIT_ROUNDS} × (30 dtk cepat + 90 dtk pelan) · {ex.tips}
      </p>
      <SwapLink onClick={() => setSwapOpen(true)} label="Ganti alat" />
      {swapOpen && <SwapSheet slot={EXERCISES.HIIT[0]} swaps={swaps} onClose={() => setSwapOpen(false)} />}
      <div className="mt-4 text-center">
        <div className={`text-2xl font-extrabold ${HIIT_COLORS[st.phase.kind]}`}>{st.phase.label}</div>
        <div className="text-6xl font-extrabold tabular-nums text-white">{fmtClock(st.remainingSec)}</div>
        <div className="text-sm text-gray-400">
          {st.phase.round ? `Putaran ${st.phase.round}/${HIIT_ROUNDS}` : st.phase.kind === 'done' ? 'Kerja bagus!' : ' '} · total {fmtClock(sec)} /{' '}
          {fmtClock(HIIT_TOTAL_SEC)}
        </div>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-bg">
        <div className={`h-full rounded-full ${st.phase.kind === 'fast' ? 'bg-pink' : 'bg-neon'}`} style={{ width: `${phasePct}%` }} />
      </div>
      <div className="mt-2 flex gap-1">
        {Array.from({ length: HIIT_ROUNDS }, (_, i) => {
          const r = i + 1;
          const cur = st.phase.round ?? (st.phase.kind === 'cool' || st.phase.kind === 'done' ? HIIT_ROUNDS + 1 : 0);
          return <div key={i} className={`h-1.5 flex-1 rounded-full ${r < cur ? 'bg-lime' : r === cur ? 'bg-pink' : 'bg-bg'}`} />;
        })}
      </div>
      <TimerButtons
        running={running}
        elapsed={sec}
        onStart={() => {
          unlockAudio();
          if (sec >= HIIT_TOTAL_SEC) resetWatch(key);
          startWatch(key, 'hiit', HIIT_TOTAL_SEC);
        }}
        onPause={() => pauseWatch(key)}
        onReset={() => resetWatch(key)}
        extra={
          w && st.phase.kind !== 'done' ? (
            <button onClick={() => seekWatch(key, nextPhaseStart(sec))} className="min-h-12 rounded-2xl bg-bg px-4 font-semibold text-gray-300">
              Lewati ⏭
            </button>
          ) : undefined
        }
      />
      <DoneButton
        done={done}
        onDone={(d) => {
          if (d) pauseWatch(key);
          onDone(d);
        }}
      />
    </Card>
  );
}

function SwapLink({ onClick, label = 'Alat tidak ada? Ganti' }: { onClick: () => void; label?: string }) {
  return (
    <button onClick={onClick} className="mt-2 min-h-11 rounded-xl bg-bg px-3 text-sm font-semibold text-amber">
      🔄 {label}
    </button>
  );
}

function BebasCard({ done, onDone }: { done: boolean; onDone: (d: boolean) => void }) {
  const ex = EXERCISES.BEBAS[0];
  return (
    <Card>
      <div className="text-xs font-semibold uppercase tracking-wider text-amber">Olahraga bebas</div>
      <h3 className="text-lg font-bold text-white">30–60 menit</h3>
      <p className="text-sm text-gray-400">{ex.name}</p>
      <DoneButton done={done} onDone={onDone} label="Sudah olahraga ✓" />
    </Card>
  );
}

// ---------- Ringkasan ----------

function SummarySheet({ plan, sets, log, swaps, onClose }: { plan: DayPlan; sets: SetLog[]; log: DayLog; swaps: Swaps; onClose: () => void }) {
  const s = summarizeSession(plan, sets, swaps);
  const partsDone = log.partsDone ?? [];
  const missing = plan.parts.filter((p) => !partComplete(p, sets, partsDone));
  const hasLift = plan.parts.some(isLiftPart);

  return (
    <Sheet onClose={onClose}>
      <div className="text-center">
        <div className="text-5xl">{log.mainMissionDone ? '🏆' : '💪'}</div>
        <h2 className="mt-2 text-xl font-extrabold text-white">{log.mainMissionDone ? 'Sesi selesai!' : 'Ringkasan sesi'}</h2>
        <p className="text-sm text-gray-400">{plan.title}</p>
      </div>
      <div className={`mt-4 grid gap-2 text-center ${hasLift ? 'grid-cols-3' : 'grid-cols-1'}`}>
        {hasLift && (
          <>
            <Stat label="Set" value={`${s.setsDone}/${s.setsTotal}`} />
            <Stat label="Volume" value={`${fmtNum(s.volumeKg)} kg`} />
          </>
        )}
        <Stat label="XP" value={log.mainMissionDone ? '+50' : '0'} accent />
      </div>
      {!log.mainMissionDone && missing.length > 0 && (
        <p className="mt-3 rounded-xl bg-amber/10 px-3 py-2 text-sm text-amber">
          Misi utama selesai kalau semua bagian sudah dicentang. Belum: {missing.map(describePart).join(', ')}.
        </p>
      )}
      {s.suggestions.length > 0 && (
        <div className="mt-3 rounded-xl bg-lime/10 px-3 py-2 text-sm text-lime">
          <p className="font-semibold">📈 Siap naik level minggu depan:</p>
          <ul className="mt-1 list-disc pl-5">
            {s.suggestions.map((n) => (
              <li key={n.name}>
                <b>{n.name}</b>: {n.bodyweight ? 'tambah 2–3 repetisi atau variasi lebih berat' : 'naikkan beban 1–2,5 kg'}
              </li>
            ))}
          </ul>
        </div>
      )}
      <button onClick={onClose} className="mt-4 min-h-12 w-full rounded-2xl bg-neon font-bold text-bg">
        Oke
      </button>
    </Sheet>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-2xl bg-bg px-2 py-3">
      <div className={`text-xl font-extrabold ${accent ? 'text-neon' : 'text-white'}`}>{value}</div>
      <div className="text-xs text-gray-400">{label}</div>
    </div>
  );
}
