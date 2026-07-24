import { DashboardStats } from "@/lib/stats";

const nf = new Intl.NumberFormat("fr-FR");

function pct(n: number, total: number): string {
  if (!total) return "0 %";
  return `${((n / total) * 100).toFixed(0)} %`;
}

interface Card {
  label: string;
  value: string;
  chip: string;
  caption: string;
  accent: string;
  glyph: React.ReactNode;
  viz: React.ReactNode;
}

export function StatCards({ stats }: { stats: DashboardStats }) {
  const dailyTotals = stats.daily.map((d) => d.total);
  const dailyFlagged = stats.daily.map((d) => d.flagged);
  const hourly = stats.hourly.map((h) => h.events);
  const mlRecall = Math.round(stats.mlScore.recall * 100);
  const mlPrec = Math.round(stats.mlScore.precision * 100);

  const cards: Card[] = [
    {
      label: "Événements totaux",
      value: nf.format(stats.totalEvents),
      chip: `${stats.dateRange.days} j`,
      caption: "Trafic collecté · 4 sites",
      accent: "var(--steel)",
      glyph: <path d="M3 12h4l2.5 6 4-13L16 12h5" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />,
      viz: <SparkBars values={dailyTotals} color="var(--steel)" />,
    },
    {
      label: "Signalés · Règles",
      value: nf.format(stats.flaggedByRules),
      chip: `${pct(stats.flaggedByRules, stats.totalEvents)} du trafic`,
      caption: "Détection par 4 règles écrites",
      accent: "var(--signal)",
      glyph: (
        <>
          <path d="M4 5h16M4 12h16M4 19h10" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="18" cy="19" r="2.2" strokeWidth="1.7" />
        </>
      ),
      viz: <SparkBars values={dailyFlagged} color="var(--signal)" />,
    },
    {
      label: "Signalés · IA",
      value: nf.format(stats.flaggedByMl),
      chip: `${mlRecall} % rappel`,
      caption: `Précision ${mlPrec} % · Isolation Forest`,
      accent: "var(--amber)",
      glyph: (
        <>
          <circle cx="12" cy="12" r="3" strokeWidth="1.7" />
          <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" strokeWidth="1.7" strokeLinecap="round" />
        </>
      ),
      viz: <SparkArea values={hourly} color="var(--amber)" id="iaSpark" />,
    },
    {
      label: "Types d’attaque détectés",
      value: `${stats.attackTypesDetected} / 4`,
      chip: `${stats.totalAttacks} événements`,
      caption: "24 intrusions injectées",
      accent: "var(--alert)",
      glyph: (
        <>
          <path d="M12 3 3 7v5c0 5 3.8 8.2 9 9.5 5.2-1.3 9-4.5 9-9.5V7l-9-4Z" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M12 8v4M12 15.5v.5" strokeWidth="1.7" strokeLinecap="round" />
        </>
      ),
      viz: <SegPills total={4} filled={stats.attackTypesDetected} color="var(--alert)" />,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c, i) => (
        <div
          key={c.label}
          className="rise card-shadow rounded-2xl border border-border bg-panel p-5"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span
                className="grid h-8 w-8 place-items-center rounded-lg"
                style={{ background: `color-mix(in srgb, ${c.accent} 14%, transparent)` }}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={c.accent} aria-hidden>
                  {c.glyph}
                </svg>
              </span>
              <span className="text-[13px] font-medium text-muted">{c.label}</span>
            </div>
            <span className="text-muted/50" aria-hidden>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" />
              </svg>
            </span>
          </div>

          <div className="mt-4 flex items-center gap-2.5">
            <span className="text-[34px] font-semibold leading-none tracking-tight text-text tabular-nums">
              {c.value}
            </span>
            <span className="rounded-full bg-[color:var(--highlight)] px-2 py-0.5 text-[11px] font-semibold text-[color:var(--brand-ink)]">
              {c.chip}
            </span>
          </div>
          <p className="mt-1.5 text-[12px] text-muted">{c.caption}</p>

          <div className="mt-4 h-11">{c.viz}</div>
        </div>
      ))}
    </div>
  );
}

/* ── Micro-visualisations (inline SVG, theme via CSS vars) ────── */

function SparkBars({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(1, ...values);
  const n = values.length;
  return (
    <svg viewBox={`0 0 ${n} 30`} preserveAspectRatio="none" className="h-full w-full" aria-hidden>
      {values.map((v, i) => {
        const h = Math.max(1, (v / max) * 30);
        return (
          <rect
            key={i}
            x={i + 0.14}
            y={30 - h}
            width={0.72}
            height={h}
            rx={0.28}
            fill={color}
            opacity={0.35 + 0.65 * (i / Math.max(1, n - 1))}
          />
        );
      })}
    </svg>
  );
}

function SparkArea({ values, color, id }: { values: number[]; color: string; id: string }) {
  const max = Math.max(1, ...values);
  const n = values.length;
  const pts = values.map((v, i) => `${(i / (n - 1)) * 100},${30 - (v / max) * 27}`);
  const line = `M ${pts.join(" L ")}`;
  const area = `${line} L 100,30 L 0,30 Z`;
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.32} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function SegPills({ total, filled, color }: { total: number; filled: number; color: string }) {
  return (
    <div className="flex h-full gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className="flex-1 rounded-md"
          style={{ background: i < filled ? color : "var(--border-strong)", opacity: i < filled ? 1 : 0.6 }}
        />
      ))}
    </div>
  );
}
