import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Header from '../components/Header';
import { db } from '../lib/db';
import { useGame } from '../lib/GameContext';
import { useUI } from '../lib/store';
import { formatDateShort } from '../lib/dates';
import { fmtNum } from '../lib/format';
import {
  calendar30,
  chartRange,
  liftHistory,
  RAPID_LOSS_MESSAGE,
  stepSeries,
  waistSeries,
  weightSeries,
} from '../lib/progress';
import type { StoredProfile } from '../lib/types';

const C = {
  neon: '#22d3ee',
  lime: '#a3e635',
  pink: '#f472b6',
  amber: '#fbbf24',
  grid: '#262a3a',
  axis: '#6b7280',
  dot: '#e5e7eb',
};

const axisProps = { stroke: C.axis, fontSize: 11, tickLine: false, axisLine: false } as const;
const tooltipProps = {
  contentStyle: { background: '#161826', border: '1px solid #2a2e40', borderRadius: 12, fontSize: 12 },
  labelStyle: { color: '#9ca3af' },
  labelFormatter: (d: unknown) => formatDateShort(String(d)),
  cursor: { stroke: '#374151' },
} as const;

export default function Progress({ profile }: { profile: StoredProfile }) {
  const today = useUI((s) => s.today);
  const { rapidLossKg } = useGame();
  const days = useLiveQuery(() => db.days.toArray(), []);
  const sets = useLiveQuery(() => db.sets.toArray(), []);

  const data = useMemo(() => {
    if (!days) return null;
    const range = chartRange(profile.startDate, today);
    return {
      weight: weightSeries(days, range).map((p) => (p.date > today ? { date: p.date } : p)),
      waist: waistSeries(days),
      steps: stepSeries(days, range, profile.startDate),
      cal: calendar30(profile, days, today),
    };
  }, [days, profile, today]);

  if (!data || !sets) return <Header title="Progres" />;

  const weights = data.weight.flatMap((p) => (p.weight != null ? [p.weight] : []));
  const lastAvg = [...data.weight].reverse().find((p) => p.avg != null && p.date <= today)?.avg;
  const lo = Math.floor(Math.min(...weights, profile.finalTargetKg) - 1);
  const hi = Math.ceil(Math.max(...weights, profile.startWeightKg) + 1);
  const tickDates = data.weight.filter((_, i) => i % 7 === 0).map((p) => p.date);
  const stepDays = data.steps.filter((s) => s.date <= today);
  const stepHits = stepDays.filter((s) => s.hit).length;

  return (
    <div className="pb-6">
      <Header title="Progres" subtitle="Grafik dan riwayat 30 hari" />
      <div className="px-4">
        {rapidLossKg != null && (
          <div className="mb-3 rounded-2xl border border-amber/40 bg-amber/10 p-4 text-sm text-amber">
            <div className="mb-1 font-bold">⚠️ Pelan-pelan saja</div>
            {RAPID_LOSS_MESSAGE}
          </div>
        )}

        <Section
          title="Berat badan"
          right={lastAvg != null ? `rata-rata 7 hari ${fmtNum(Math.round(lastAvg * 10) / 10)} kg` : undefined}
        >
          {weights.length === 0 ? (
            <Empty text="Belum ada catatan berat. Timbang di hari Senin, Rabu, dan Jumat." />
          ) : (
            <>
              <div className="h-56">
                <ResponsiveContainer>
                  <ComposedChart data={data.weight} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                    <CartesianGrid stroke={C.grid} vertical={false} />
                    <XAxis dataKey="date" ticks={tickDates} tickFormatter={formatDateShort} {...axisProps} />
                    <YAxis domain={[lo, hi]} allowDecimals={false} {...axisProps} />
                    <Tooltip
                      {...tooltipProps}
                      formatter={(v, name) => [`${fmtNum(Math.round(Number(v) * 10) / 10)} kg`, name === 'avg' ? 'Rata-rata 7 hari' : 'Timbang']}
                    />
                    <ReferenceLine y={profile.monthTargetKg} stroke={C.lime} strokeDasharray="5 4" label={{ value: `${fmtNum(profile.monthTargetKg)}`, fill: C.lime, fontSize: 11, position: 'insideTopRight' }} />
                    <ReferenceLine y={profile.finalTargetKg} stroke={C.pink} strokeDasharray="5 4" label={{ value: `${fmtNum(profile.finalTargetKg)}`, fill: C.pink, fontSize: 11, position: 'insideTopRight' }} />
                    <Line dataKey="avg" stroke={C.neon} strokeWidth={3} dot={false} connectNulls isAnimationActive={false} />
                    <Line dataKey="weight" stroke="none" dot={{ r: 3, fill: C.dot, stroke: 'none' }} activeDot={{ r: 5 }} isAnimationActive={false} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              <Legend
                items={[
                  { color: C.dot, label: 'Timbang harian', dot: true },
                  { color: C.neon, label: 'Rata-rata 7 hari' },
                  { color: C.lime, label: 'Target bulan ini', dashed: true },
                  { color: C.pink, label: 'Target akhir', dashed: true },
                ]}
              />
            </>
          )}
        </Section>

        <Section title="Lingkar pinggang" right={data.waist.length ? `${fmtNum(data.waist.at(-1)!.waist)} cm` : undefined}>
          {data.waist.length === 0 ? (
            <Empty text="Belum ada catatan. Ukur setiap hari Minggu, sejajar pusar." />
          ) : (
            <div className="h-44">
              <ResponsiveContainer>
                <LineChart data={data.waist} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                  <CartesianGrid stroke={C.grid} vertical={false} />
                  <XAxis dataKey="date" tickFormatter={formatDateShort} {...axisProps} />
                  <YAxis domain={['dataMin - 2', 'dataMax + 2']} allowDecimals={false} {...axisProps} />
                  <Tooltip {...tooltipProps} formatter={(v) => [`${fmtNum(Number(v))} cm`, 'Pinggang']} />
                  <Line dataKey="waist" stroke={C.amber} strokeWidth={3} dot={{ r: 4, fill: C.amber }} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Section>

        <Section title="Langkah harian" right={`${stepHits}/${stepDays.length} hari capai target`}>
          <div className="h-48">
            <ResponsiveContainer>
              <ComposedChart data={data.steps} margin={{ top: 8, right: 8, bottom: 0, left: -10 }}>
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="date" ticks={tickDates} tickFormatter={formatDateShort} {...axisProps} />
                <YAxis tickFormatter={(v: number) => (v >= 1000 ? `${v / 1000}rb` : String(v))} {...axisProps} />
                <Tooltip
                  {...tooltipProps}
                  cursor={{ fill: '#ffffff10' }}
                  formatter={(v, name) => [fmtNum(Number(v)), name === 'target' ? 'Target' : 'Langkah']}
                />
                <Bar dataKey="steps" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                  {data.steps.map((s) => (
                    <Cell key={s.date} fill={s.hit ? C.lime : C.neon} fillOpacity={s.hit ? 1 : 0.55} />
                  ))}
                </Bar>
                <Line dataKey="target" type="stepAfter" stroke={C.amber} strokeDasharray="4 3" strokeWidth={2} dot={false} isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <Legend
            items={[
              { color: C.lime, label: 'Capai target', dot: true },
              { color: C.neon, label: 'Belum', dot: true },
              { color: C.amber, label: 'Target harian', dashed: true },
            ]}
          />
        </Section>

        <Section title="Kalender 30 hari">
          <div className="grid grid-cols-7 gap-1.5">
            {data.cal.map((c) => {
              const ratio = c.total ? c.done / c.total : 0;
              const isToday = c.date === today;
              return (
                <div
                  key={c.date}
                  className={`flex aspect-square flex-col items-center justify-center rounded-xl text-xs ${isToday ? 'ring-2 ring-white' : ''}`}
                  style={{ background: c.future ? '#161826' : heat(ratio, c.perfect) }}
                  title={`${formatDateShort(c.date)}: ${c.done}/${c.total}`}
                >
                  <span className={`font-bold ${c.future ? 'text-gray-600' : ratio >= 0.5 ? 'text-bg' : 'text-white'}`}>{c.day}</span>
                  {!c.future && (
                    <span className={`text-[10px] ${ratio >= 0.5 ? 'text-bg/70' : 'text-gray-400'}`}>
                      {c.perfect ? '⭐' : `${c.done}/${c.total}`}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-gray-400">
            <span>Sedikit</span>
            <div className="flex gap-1">
              {[0, 0.25, 0.5, 0.75, 1].map((r) => (
                <span key={r} className="h-3 w-6 rounded" style={{ background: heat(r, r === 1) }} />
              ))}
            </div>
            <span>Sempurna ⭐</span>
          </div>
        </Section>

        <LiftHistory sets={sets} />
      </div>
    </div>
  );
}

/** Warna kalender: abu → biru → hijau neon. */
function heat(ratio: number, perfect: boolean): string {
  if (perfect) return C.lime;
  if (ratio <= 0) return '#22263a';
  if (ratio < 0.34) return '#155e75';
  if (ratio < 0.67) return '#0891b2';
  return C.neon;
}

function LiftHistory({ sets }: { sets: import('../lib/types').SetLog[] }) {
  const hist = useMemo(() => liftHistory(sets), [sets]);
  const names = useMemo(
    () => [...hist.keys()].sort((a, b) => (hist.get(b)!.at(-1)!.date.localeCompare(hist.get(a)!.at(-1)!.date)) || a.localeCompare(b)),
    [hist],
  );
  const [picked, setPicked] = useState<string | null>(null);
  const ex = picked && hist.has(picked) ? picked : names[0];
  const entries = ex ? hist.get(ex)! : [];

  return (
    <Section title="Riwayat beban">
      {names.length === 0 ? (
        <Empty text="Belum ada set yang dicatat. Mulai dari tab Latihan." />
      ) : (
        <>
          <select
            value={ex}
            onChange={(e) => setPicked(e.target.value)}
            className="mb-3 min-h-11 w-full rounded-xl bg-bg px-3 font-semibold text-white outline-none ring-1 ring-line"
          >
            {names.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          {entries.length > 1 && (
            <div className="h-36">
              <ResponsiveContainer>
                <LineChart data={entries} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                  <CartesianGrid stroke={C.grid} vertical={false} />
                  <XAxis dataKey="date" tickFormatter={formatDateShort} {...axisProps} />
                  <YAxis domain={['dataMin - 2', 'dataMax + 2']} allowDecimals={false} {...axisProps} />
                  <Tooltip {...tooltipProps} formatter={(v) => [`${fmtNum(Number(v))} kg`, 'Set terberat']} />
                  <Line dataKey="topKg" stroke={C.pink} strokeWidth={3} dot={{ r: 4, fill: C.pink }} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="mt-2 divide-y divide-line">
            {[...entries].reverse().map((e) => (
              <div key={e.date} className="grid grid-cols-[4.5rem_1fr_auto] items-center py-2.5 text-sm">
                <span className="text-gray-400">{formatDateShort(e.date)}</span>
                <span className="font-semibold text-white">
                  {e.topKg > 0 ? `${fmtNum(e.topKg)} kg × ${e.topReps}` : `${e.topReps} rep`}
                </span>
                <span className="text-right text-xs text-gray-500">
                  {e.sets} set{e.volume > 0 ? ` · ${fmtNum(e.volume)} kg` : ''}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </Section>
  );
}

function Section({ title, right, children }: { title: string; right?: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <div className="mb-2 flex items-baseline justify-between px-1">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">{title}</h2>
        {right && <span className="text-xs text-gray-400">{right}</span>}
      </div>
      <div className="rounded-3xl bg-panel p-4">{children}</div>
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="py-6 text-center text-sm text-gray-400">{text}</p>;
}

function Legend({ items }: { items: { color: string; label: string; dot?: boolean; dashed?: boolean }[] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-400">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5">
          {i.dot ? (
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: i.color }} />
          ) : (
            <span className="w-4 border-t-2" style={{ borderColor: i.color, borderStyle: i.dashed ? 'dashed' : 'solid' }} />
          )}
          {i.label}
        </span>
      ))}
    </div>
  );
}
