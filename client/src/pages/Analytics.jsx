import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BookMarked, Flame, MessageCircle, RefreshCw, Sparkles } from 'lucide-react';
import { fetchAnalytics } from '../api/analytics.js';

const RANGES = [
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
  { key: '90d', label: '90 days' },
  { key: 'all', label: 'All time' },
];

const COLORS = {
  forest: '#0F3B2A',
  orange: '#FF5A1F',
  sage: '#789082',
  grid: '#D8DED4',
  text: '#496A5D',
};

const SERIES = [
  { key: 'explanations', label: 'Unpacked', color: COLORS.forest, fillOpacity: 0.14 },
  { key: 'termsSaved', label: 'Terms saved', color: COLORS.orange, fillOpacity: 0 },
  { key: 'followUps', label: 'Follow-ups', color: COLORS.sage, fillOpacity: 0 },
];

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// 'YYYY-MM-DD' -> readable label. Parsed by hand so time zones can't shift the day.
function formatBucket(bucket, unit, long = false) {
  const [y, m, d] = bucket.split('-').map(Number);
  const date = new Date(y, m - 1, d);

  if (unit === 'month') {
    return date.toLocaleDateString('en-US', long ? { month: 'long', year: 'numeric' } : { month: 'short', year: '2-digit' });
  }
  return date.toLocaleDateString('en-US', long ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' });
}

// True on phone-sized screens, so chart labels can use less room.
function useIsNarrow() {
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && !!window.matchMedia?.('(max-width: 639px)').matches
  );

  useEffect(() => {
    const query = window.matchMedia?.('(max-width: 639px)');
    if (!query) return undefined;
    const onChange = (event) => setNarrow(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return narrow;
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------------
   DATA
---------------------------------------------------------------- */

function useAnalytics(range) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setError('');

    try {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await fetchAnalytics(range, timeZone);
      if (id !== requestId.current) return; // a newer request replaced this one
      setData(result);
    } catch (err) {
      if (id !== requestId.current) return;
      setError(err.response?.data?.error || 'Could not load your insights. Please try again.');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
}

/* ---------------------------------------------------------------
   SMALL BUILDING BLOCKS
---------------------------------------------------------------- */

function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="rounded-2xl border border-[#D8DED4] bg-[#FDFBF5] p-6 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#496A5D]">{label}</p>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#E7EEE8] text-[#0F3B2A]">
          <Icon size={17} />
        </span>
      </div>

      <p className="mt-5 text-[44px] font-bold leading-none tracking-[-0.04em] text-[#0F3B2A]">{value}</p>

      {hint && <p className="mt-3 text-sm text-[#60766B]">{hint}</p>}
    </div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <section className="rounded-2xl border border-[#D8DED4] bg-[#FDFBF5] p-6 shadow-card sm:p-7">
      <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0F3B2A]">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-[#60766B]">{subtitle}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function EmptyNote({ children }) {
  return <p className="py-10 text-center text-sm leading-6 text-[#60766B]">{children}</p>;
}

function TooltipBox({ title, children }) {
  return (
    <div className="rounded-xl border border-[#D8DED4] bg-[#FDFBF5] px-4 py-3 text-sm shadow-card">
      <p className="font-bold text-[#0F3B2A]">{title}</p>
      <div className="mt-2 space-y-1">{children}</div>
    </div>
  );
}

function ActivityTooltip({ active, payload, label, unit }) {
  if (!active || !payload?.length) return null;

  return (
    <TooltipBox title={formatBucket(label, unit, true)}>
      {payload.map((item) => (
        <div key={item.dataKey} className="flex items-center justify-between gap-6 text-[#496A5D]">
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
            {item.name}
          </span>
          <span className="font-semibold text-[#123326]">{item.value}</span>
        </div>
      ))}
    </TooltipBox>
  );
}

function CountTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { label, count } = payload[0].payload;

  return (
    <TooltipBox title={label}>
      <p className="text-[#496A5D]">{plural(count, 'explanation')}</p>
    </TooltipBox>
  );
}

/* ---------------------------------------------------------------
   CHARTS
---------------------------------------------------------------- */

function ActivityChart({ data, unit, summary }) {
  const animate = !prefersReducedMotion();

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        {SERIES.map((series) => (
          <span key={series.key} className="inline-flex items-center gap-2 text-sm text-[#496A5D]">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: series.color }} />
            {series.label}
          </span>
        ))}
      </div>

      <div role="img" aria-label={summary} className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="bucket"
              tickFormatter={(value) => formatBucket(value, unit)}
              tick={{ fontSize: 12, fill: COLORS.text }}
              tickLine={false}
              axisLine={{ stroke: COLORS.grid }}
              minTickGap={28}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 12, fill: COLORS.text }}
              tickLine={false}
              axisLine={false}
              width={40}
            />
            <Tooltip content={<ActivityTooltip unit={unit} />} />
            {SERIES.map((series) => (
              <Area
                key={series.key}
                type="monotone"
                dataKey={series.key}
                name={series.label}
                stroke={series.color}
                strokeWidth={2}
                fill={series.color}
                fillOpacity={series.fillOpacity}
                dot={false}
                activeDot={{ r: 4 }}
                isAnimationActive={animate}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function BarsChart({ items, color, summary }) {
  const animate = !prefersReducedMotion();
  const narrow = useIsNarrow();
  const height = Math.max(items.length * 44 + 12, 100);

  return (
    <div role="img" aria-label={summary} className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={items} layout="vertical" margin={{ top: 0, right: 36, bottom: 0, left: 0 }}>
          <XAxis type="number" hide domain={[0, 'dataMax']} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="label"
            width={narrow ? 112 : 150}
            tick={{ fontSize: narrow ? 12 : 13, fill: '#123326' }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip cursor={{ fill: 'rgba(15, 59, 42, 0.05)' }} content={<CountTooltip />} />
          <Bar
            dataKey="count"
            fill={color}
            radius={[0, 6, 6, 0]}
            barSize={18}
            label={{ position: 'right', fontSize: 13, fill: '#123326' }}
            isAnimationActive={animate}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function TopTerms({ terms }) {
  const max = Math.max(...terms.map((t) => t.count), 1);

  return (
    <ol className="grid gap-x-8 sm:grid-flow-col sm:grid-rows-5">
      {terms.map((item, index) => (
        <li key={item.term} className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-3 border-b border-[#CCD5CA] py-3">
          <span className="text-sm font-bold text-[#AFC0B3]">{String(index + 1).padStart(2, '0')}</span>

          <div className="min-w-0">
            <p className="truncate font-semibold text-[#0F3B2A]">{item.term}</p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[#E7EEE8]">
              <div className="h-1.5 rounded-full bg-[#FF5A1F]" style={{ width: `${(item.count / max) * 100}%` }} />
            </div>
          </div>

          <span className="text-sm font-semibold text-[#496A5D]">×{item.count}</span>
        </li>
      ))}
    </ol>
  );
}

/* ---------------------------------------------------------------
   PAGE
---------------------------------------------------------------- */

function LoadingSkeleton() {
  return (
    <div className="mt-10 space-y-6" aria-hidden="true">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-[150px] animate-pulse rounded-2xl bg-[#E4E7DF]" />
        ))}
      </div>
      <div className="h-[390px] animate-pulse rounded-2xl bg-[#E4E7DF]" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-[280px] animate-pulse rounded-2xl bg-[#E4E7DF]" />
        <div className="h-[280px] animate-pulse rounded-2xl bg-[#E4E7DF]" />
      </div>
    </div>
  );
}

export default function Analytics() {
  const [range, setRange] = useState('30d');
  const { data, loading, error, reload } = useAnalytics(range);

  const rangeLabel = RANGES.find((r) => r.key === range).label.toLowerCase();
  const totals = data?.totals;
  const hasActivity = totals && totals.explanations + totals.termsSaved + totals.followUps > 0;

  return (
    <main className="min-h-screen bg-[#F7F3EA] text-[#123326]">
      <div className="mx-auto max-w-[1220px] px-6 pb-24 pt-16 sm:px-8 lg:px-10 lg:pt-20">
        {/* =====================================================
            PAGE HEADER
        ===================================================== */}

        <section className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#496A5D]">
              Usage analytics
            </p>

            <h1 className="mt-5 text-[48px] font-bold leading-[0.98] tracking-[-0.045em] text-[#0F3B2A] sm:text-[58px] lg:text-[62px]">
              Your learning insights
            </h1>

            <p className="mt-6 max-w-[700px] text-[17px] leading-7 text-[#496A5D] sm:text-[18px]">
              What you have unpacked, saved and asked about. Your counts keep
              their history even if you delete an item later.
            </p>
          </div>

          <div role="group" aria-label="Time range" className="flex flex-wrap gap-2">
            {RANGES.map((item) => {
              const active = item.key === range;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRange(item.key)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                    active
                      ? 'bg-[#0F3B2A] text-[#FDFBF5]'
                      : 'border border-[#C9D2C7] text-[#496A5D] hover:bg-[#EDE9DE] hover:text-[#0F3B2A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* =====================================================
            ERROR
        ===================================================== */}

        {error && (
          <div
            role="alert"
            className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-[#F2B8A5] bg-[#FFF0EA] px-5 py-4 text-sm text-[#9B351F]"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={reload}
              className="inline-flex items-center gap-2 rounded-full border border-[#E7A58F] px-4 py-1.5 font-semibold hover:bg-[#FFE3D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
            >
              <RefreshCw size={14} />
              Try again
            </button>
          </div>
        )}

        {/* =====================================================
            LOADING (first load only)
        ===================================================== */}

        {!data && loading && <LoadingSkeleton />}

        {/* =====================================================
            DASHBOARD
        ===================================================== */}

        {data && (
          <div className={`mt-10 space-y-6 transition-opacity ${loading ? 'opacity-60' : 'opacity-100'}`}>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard
                icon={Sparkles}
                label="Unpacked"
                value={totals.explanations}
                hint={`${totals.pdfs} from PDFs · ${totals.pastedText} pasted`}
              />
              <StatCard
                icon={BookMarked}
                label="Terms saved"
                value={totals.termsSaved}
                hint={
                  totals.explanations > 0
                    ? `${(totals.termsSaved / totals.explanations).toFixed(1)} per explanation`
                    : 'Save terms from any explanation'
                }
              />
              <StatCard
                icon={MessageCircle}
                label="Follow-ups"
                value={totals.followUps}
                hint="Questions asked in Talk with AI"
              />
              <StatCard
                icon={Flame}
                label="Day streak"
                value={data.streak}
                hint={`${plural(data.activeDays, 'active day')} in this period`}
              />
            </div>

            {!hasActivity ? (
              <ChartCard title="Nothing to chart yet">
                <EmptyNote>
                  {range === 'all'
                    ? 'Your insights will appear here once you unpack something.'
                    : `No activity in the last ${rangeLabel}. Try a longer range, or unpack something new.`}
                  <br />
                  <Link
                    to="/workspace"
                    className="mt-4 inline-block font-bold text-[#0F3B2A] underline decoration-[#FF5A1F] decoration-2 underline-offset-4 hover:text-[#FF5A1F]"
                  >
                    Go to your workspace
                  </Link>
                </EmptyNote>
              </ChartCard>
            ) : (
              <>
                <ChartCard
                  title="Activity over time"
                  subtitle={`${data.bucket === 'month' ? 'Per month' : 'Per day'} · ${data.timeZone}`}
                >
                  <ActivityChart
                    data={data.activity}
                    unit={data.bucket}
                    summary={`Activity over the ${rangeLabel}: ${plural(totals.explanations, 'explanation')}, ${plural(totals.termsSaved, 'term')} saved and ${plural(totals.followUps, 'follow-up question')}.`}
                  />
                </ChartCard>

                <div className="grid gap-6 lg:grid-cols-2">
                  <ChartCard title="By level" subtitle="How deep you ask for explanations">
                    {data.levels.length ? (
                      <BarsChart
                        items={data.levels}
                        color={COLORS.forest}
                        summary={`Explanations by level: ${data.levels.map((l) => `${l.label} ${l.count}`).join(', ')}.`}
                      />
                    ) : (
                      <EmptyNote>No explanations in this period.</EmptyNote>
                    )}
                  </ChartCard>

                  <ChartCard title="By purpose" subtitle="Why you are reading">
                    {data.purposes.length ? (
                      <BarsChart
                        items={data.purposes}
                        color={COLORS.orange}
                        summary={`Explanations by purpose: ${data.purposes.map((p) => `${p.label} ${p.count}`).join(', ')}.`}
                      />
                    ) : (
                      <EmptyNote>No explanations in this period.</EmptyNote>
                    )}
                  </ChartCard>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <ChartCard title="Topics you explore" subtitle="Chosen automatically for each new explanation">
                    {data.topics.length ? (
                      <BarsChart
                        items={data.topics}
                        color={COLORS.sage}
                        summary={`Explanations by topic: ${data.topics.map((t) => `${t.label} ${t.count}`).join(', ')}.`}
                      />
                    ) : (
                      <EmptyNote>
                        Topic labels are added to new explanations. Unpack something new and it will show up here.
                      </EmptyNote>
                    )}
                    {data.unlabelledTopics > 0 && (
                      <p className="mt-4 text-sm text-[#60766B]">
                        {plural(data.unlabelledTopics, 'earlier explanation')} {data.unlabelledTopics === 1 ? 'has' : 'have'} no topic label.
                      </p>
                    )}
                  </ChartCard>

                  <ChartCard title="Jargon you keep meeting" subtitle="Most frequent terms across your explanations">
                    {data.topTerms.length ? (
                      <TopTerms terms={data.topTerms} />
                    ) : (
                      <EmptyNote>No jargon terms recorded in this period.</EmptyNote>
                    )}
                  </ChartCard>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}