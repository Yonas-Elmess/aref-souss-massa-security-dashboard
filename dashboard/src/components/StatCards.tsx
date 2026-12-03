import { DashboardStats } from "@/lib/stats";
import { ATTACK_META } from "@/lib/types";

const nf = new Intl.NumberFormat("fr-FR");

function pct(n: number, total: number): string {
  if (!total) return "0 %";
  return `${((n / total) * 100).toFixed(0)} %`;
}

interface Card {
  label: string;
  value: string;
  chip: string;
  chipDot: string;
  caption: string;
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
      chip: `${stats.dateRange.days} jours`,
      chipDot: "var(--steel)",
      caption: "Trafic collecté · 3 écoles",
      glyph: <path d="M3 12h4l2.5 6 4-13L16 12h5" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />,
      viz: <SparkBars values={dailyTotals} color="#5B8CFF" id="sbTotal" />,
    },
    {
      label: "Signalés · Règles",
      value: nf.format(stats.flaggedByRules),
      chip: `${pct(stats.flaggedByRules, stats.totalEvents)} du trafic`,
      chipDot: "var(--signal)",
      caption: "Détection par 4 règles écrites",
      glyph: (
        <>
          <path d="M4 5h16M4 12h16M4 19h10" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="18" cy="19" r="2.2" strokeWidth="1.7" />
        </>
      ),
      viz: <SparkBars values={dailyFlagged} color="#3DD68C" id="sbRules" />,
    },
    {
      label: "Signalés · IA",
      value: nf.format(stats.flaggedByMl),
      chip: `${mlRecall} % rappel`,
      chipDot: "var(--amber)",
      caption: `Isolation Forest · préc. ${mlPrec} %`,
      glyph: (
        <>
          <circle cx="12" cy="12" r="3" strokeWidth="1.7" />
          <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" strokeWidth="1.7" strokeLinecap="round" />
        </>
      ),
      viz: <SparkArea values={hourly} color="#F0A63A" id="saIa" />,
    },
    {
      label: "Types d’attaque détectés",
      value: `${stats.attackTypesDetected} / 4`,
      chip: `${stats.totalAttacks} événements`,
      chipDot: "var(--alert)",
      caption: "24 intrusions injectées",
      glyph: (
        <>
          <path d="M12 3 3 7v5c0 5 3.8 8.2 9 9.5 5.2-1.3 9-4.5 9-9.5V7l-9-4Z" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M12 8v4M12 15.5v.5" strokeWidth="1.7" strokeLinecap="round" />
        </>
      ),
      viz: <AttackMix slices={stats.attackSlices} />,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c, i) => (
        <div
          key={c.label}
          className="rise card-shadow rounded-[20px] border border-border bg-panel p-5"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <div className="flex items-center gap-3">
            <span className="icon-orb h-10 w-10">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
                {c.glyph}
              </svg>
            </span>
            <span className="text-[14px] font-medium text-muted">{c.label}</span>
          </div>

          <div className="mt-5 text-[36px] font-semibold leading-none tracking-tight tabular-nums">
            <span className="num-grad">{c.value}</span>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <p className="truncate text-[12px] text-muted">{c.caption}</p>
            <span className="glass-pill">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.chipDot, boxShadow: `0 0 6px ${c.chipDot}` }} />
              {c.chip}
            </span>
          </div>

          <div className="mt-4 h-12">{c.viz}</div>
        </div>
      ))}
    </div>
  );
}

/* ── Micro-visualisations (inline SVG) ───────────────────────── */

function SparkBars({ values, color, id }: { values: number[]; color: string; id: string }) {
  const max = Math.max(1, ...values);
  const n = values.length;
  return (
    <svg viewBox={`0 0 ${n} 30`} preserveAspectRatio="none" className="h-full w-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={1} />
          <stop offset="100%" stopColor={color} stopOpacity={0.12} />
        </linearGradient>
      </defs>
      {values.map((v, i) => {
        const h = Math.max(0.8, (v / max) * 30);
        return (
          <rect
            key={i}
            x={i + 0.2}
            y={30 - h}
            width={0.6}
            height={h}
            rx={0.3}
            fill={`url(#${id})`}
          />
        );
      })}
    </svg>
  );
}

function SparkArea({ values, color, id }: { values: number[]; color: string; id: string }) {
  const max = Math.max(1, ...values);
  const n = values.length;
  // Smooth the line with a simple Catmull-Rom → Bézier conversion.
  const pts = values.map((v, i) => [(i / (n - 1)) * 100, 29 - (v / max) * 25] as const);
  let line = `M ${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    line += ` C ${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
  }
  const area = `${line} L 100,30 L 0,30 Z`;
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-full w-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.45} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        vectorEffect="non-scaling-stroke"
        style={{ filter: `drop-shadow(0 0 4px ${color})` }}
      />
    </svg>
  );
}

/** The four attack types with their real event counts, each on a hatched
 *  track scaled to the largest type — replaces four identical blocks. */
function AttackMix({ slices }: { slices: DashboardStats["attackSlices"] }) {
  const max = Math.max(1, ...slices.map((s) => s.count));
  const ordered = [...slices].sort((a, b) => b.count - a.count);
  return (
    <div className="grid h-full grid-cols-4 gap-4">
      {ordered.map((s) => (
        <div key={s.type} className="flex flex-col justify-end gap-1.5" title={s.label}>
          <div className="flex items-baseline justify-between font-mono text-[10px] leading-none">
            <span className="text-muted">{ATTACK_META[s.type].short}</span>
            <span className="text-text">{s.count}</span>
          </div>
          <div className="track-hatch h-1.5 overflow-hidden rounded-full">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(6, (s.count / max) * 100)}%`,
                background: s.color,
                boxShadow: `0 0 8px ${s.color}`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
