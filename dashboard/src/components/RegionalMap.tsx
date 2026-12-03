"use client";

import { useMemo, useState } from "react";
import { Site, ATTACK_META, NetworkEvent } from "@/lib/types";
import { useAttackFeed } from "@/lib/useAttackFeed";
import { Panel } from "./Panel";
import mapData from "@/lib/moroccoMap.json";

export interface SiteStat {
  total: number;
  flagged: number;
  attacks: number;
}
export type SiteStats = Record<Site, SiteStat>;

type PinId = Site | "AREF";

interface MapCity {
  id: string;
  name: string;
  kind: string;
  x: number;
  y: number;
}

const { width: W, height: H, regions, cities } = mapData as {
  width: number;
  height: number;
  regions: { name: string; d: string; soussMassa: boolean }[];
  cities: MapCity[];
};

const CITY = Object.fromEntries(cities.map((c) => [c.id, c])) as Record<PinId, MapCity>;
const HUB = CITY.AREF;

// Which sites ride the serial (V.35) link vs Ethernet — mirrors the real build.
const LINK: Record<string, "ethernet" | "serial"> = {
  Agadir: "ethernet",
  Inezgane: "ethernet",
  Taroudant: "serial",
};

// IP scheme + uplink type from the Packet Tracer build, surfaced on hover.
const SITE_META: Record<PinId, { subnet: string; uplink: string }> = {
  Agadir: { subnet: "192.168.10.0/24", uplink: "Ethernet" },
  Inezgane: { subnet: "192.168.20.0/24", uplink: "Ethernet" },
  Taroudant: { subnet: "192.168.30.0/24", uplink: "Série (V.35)" },
  AREF: { subnet: "192.168.100.0/24", uplink: "Concentrateur" },
};

// Label placement: the three coastal sites are clustered, so the chips fan out
// in four directions (up / left / down / right) to stay readable.
const HTML_LABEL: Record<PinId, string> = {
  Agadir: "translate(-102%, -135%)",
  Inezgane: "translate(-105%, -40%)",
  AREF: "translate(-45%, 55%)",
  Taroudant: "translate(14%, -45%)",
};

const OCEAN = "color-mix(in srgb, var(--steel) 8%, var(--panel-2))";

const nf = new Intl.NumberFormat("fr-FR");

const SCHOOLS: Site[] = ["Agadir", "Inezgane", "Taroudant"];

export function RegionalMap({ events }: { events: NetworkEvent[] }) {
  const feed = useAttackFeed(events);
  const activeSite = feed.current?.site ?? null;

  const siteStats = useMemo<SiteStats>(() => {
    const base = () => ({ total: 0, flagged: 0, attacks: 0 });
    const m: SiteStats = { Agadir: base(), Inezgane: base(), Taroudant: base() };
    for (const e of events) {
      if (!SCHOOLS.includes(e.site)) continue;
      const s = m[e.site];
      s.total += 1;
      if (e.flaggedByRules || e.flaggedByMl) s.flagged += 1;
      if (e.isAttack) s.attacks += 1;
    }
    return m;
  }, [events]);

  const [hover, setHover] = useState<PinId | null>(null);
  const focus: PinId | null = hover ?? activeSite;

  const schools = SCHOOLS;
  const perSiteMax = Math.max(1, ...schools.map((s) => siteStats[s].attacks));

  return (
    <Panel
      title="Carte régionale — Souss-Massa"
      subtitle="Sites supervisés et incidents en temps réel"
      right={
        <div className="hidden items-center gap-4 sm:flex">
          <LegendDot color="var(--steel)" label="Site école" />
          <LegendDot color="var(--brand)" label="Académie" />
          <LegendDot color="var(--alert)" label="Sous attaque" />
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-[1fr_290px]">
        <div className="glass-inset relative aspect-[72/43] w-full overflow-hidden rounded-2xl">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full" role="img" aria-label="Carte de la région Souss-Massa">
            <defs>
              <linearGradient id="landFill" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.22" />
                <stop offset="100%" stopColor="var(--brand)" stopOpacity="0.05" />
              </linearGradient>
              <pattern id="landDots" width="9" height="9" patternUnits="userSpaceOnUse">
                <circle cx="1.5" cy="1.5" r="0.9" fill="var(--brand-ink)" fillOpacity="0.22" />
              </pattern>
              <radialGradient id="hubGlow">
                <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
              </radialGradient>
              <filter id="pinGlow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="5" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>

            {/* Atlantic */}
            <rect width={W} height={H} fill={OCEAN} />

            {/* graticule */}
            <g stroke="var(--grid)" strokeWidth="1" opacity="0.55">
              {[120, 240, 360, 480, 600].map((x) => (
                <line key={`v${x}`} x1={x} y1="0" x2={x} y2={H} strokeDasharray="2 7" />
              ))}
              {[86, 172, 258, 344].map((y) => (
                <line key={`h${y}`} x1="0" y1={y} x2={W} y2={y} strokeDasharray="2 7" />
              ))}
            </g>

            {/* Real Souss-Massa geometry (geoBoundaries / OpenStreetMap, ODbL) */}
            {regions.map((r) => (
              <g key={r.name}>
                <path d={r.d} fill={r.soussMassa ? "url(#landFill)" : "var(--panel)"} fillOpacity={r.soussMassa ? 1 : 0.5} />
                {r.soussMassa && <path d={r.d} fill="url(#landDots)" />}
                <path
                  d={r.d}
                  fill="none"
                  className={r.soussMassa ? "map-coast" : undefined}
                  stroke="var(--brand)"
                  strokeOpacity={r.soussMassa ? 0.85 : 0.2}
                  strokeWidth={r.soussMassa ? 1.6 : 1}
                />
              </g>
            ))}

            <circle cx={HUB.x} cy={HUB.y} r="220" fill="url(#hubGlow)" />

            {/* Radar rings around the academy hub */}
            <g fill="none" stroke="var(--brand)" strokeWidth="1">
              {[60, 120, 180].map((r, i) => (
                <circle key={r} cx={HUB.x} cy={HUB.y} r={r} strokeOpacity={0.22 - i * 0.06} strokeDasharray="2 5" />
              ))}
            </g>

            <text className="map-deco" x="34" y="120" fill="var(--brand-ink)" fillOpacity="0.45" fontSize="10.5"
              fontFamily="var(--font-plex-mono)" letterSpacing="2" transform="rotate(-90 34 120)">
              OCÉAN ATLANTIQUE
            </text>
            <text className="map-deco" x={W - 18} y={H - 16} textAnchor="end" fill="var(--muted)" fillOpacity="0.5"
              fontSize="10.5" fontFamily="var(--font-plex-mono)" letterSpacing="1.5">
              RÉGION SOUSS-MASSA
            </text>

            {/* Topology links over the geography */}
            {schools.map((s) => {
              const c = CITY[s];
              const on = activeSite === s;
              return (
                <g key={`link-${s}`}>
                  <line
                    x1={c.x} y1={c.y} x2={HUB.x} y2={HUB.y}
                    stroke={on ? "var(--alert)" : "var(--brand-ink)"}
                    strokeOpacity={on ? 1 : 0.45}
                    strokeWidth={on ? 2.2 : 1.3}
                    filter={on ? "url(#pinGlow)" : undefined}
                    strokeDasharray={LINK[s] === "serial" ? "7 5" : undefined}
                    style={{ transition: "stroke 0.3s" }}
                  />
                  {on && (
                    <circle key={`pkt-${feed.tick}`} r="3.6" fill="var(--alert)" filter="url(#pinGlow)">
                      <animateMotion dur="0.9s" repeatCount="1" fill="freeze"
                        path={`M ${c.x} ${c.y} L ${HUB.x} ${HUB.y}`} />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Site pins */}
            {(Object.keys(CITY) as PinId[]).map((id) => {
              const c = CITY[id];
              const hub = id === "AREF";
              const attacked = activeSite === id;
              const focused = focus === id;
              const color = attacked ? "var(--alert)" : hub ? "var(--brand)" : "var(--steel)";
              return (
                <g
                  key={id}
                  onMouseEnter={() => setHover(id)}
                  onMouseLeave={() => setHover(null)}
                  style={{ cursor: "pointer" }}
                  filter="url(#pinGlow)"
                >
                  {attacked && (
                    <circle key={`ring-${feed.tick}`} cx={c.x} cy={c.y} r="7" fill="none"
                      stroke="var(--alert)" strokeWidth="1.6" opacity="0.9">
                      <animate attributeName="r" from="7" to="26" dur="1s" fill="freeze" />
                      <animate attributeName="opacity" from="0.9" to="0" dur="1s" fill="freeze" />
                    </circle>
                  )}
                  {focused && !attacked && (
                    <circle cx={c.x} cy={c.y} r="13" fill="none" stroke="var(--brand-ink)" strokeOpacity="0.8" strokeWidth="1.4" />
                  )}
                  <circle cx={c.x} cy={c.y} r={hub ? 8 : 6.5} fill={color} style={{ transition: "fill 0.3s" }} />
                  <circle cx={c.x} cy={c.y} r={hub ? 3.2 : 2.6} fill="var(--panel)" />
                </g>
              );
            })}
          </svg>

          {/* City labels as an HTML overlay so they stay crisp at any map size */}
          <div className="pointer-events-none absolute inset-0">
            {(Object.keys(CITY) as PinId[]).map((id) => {
              const c = CITY[id];
              return (
                <span
                  key={id}
                  className="map-label absolute whitespace-nowrap rounded-md px-2 py-1 text-[10.5px] font-semibold leading-none sm:text-[11px]"
                  style={{ left: `${(c.x / W) * 100}%`, top: `${(c.y / H) * 100}%`, transform: HTML_LABEL[id] }}
                >
                  {c.name}
                </span>
              );
            })}
          </div>

          <FloatingCard focus={focus} siteStats={siteStats} />
        </div>

        {/* Live incident + rankings */}
        <div className="flex flex-col gap-3">
          <LiveIncident current={feed.current} />
          <div className="glass-inset rounded-2xl p-4">
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Attaques par site</p>
            <ul className="space-y-2.5">
              {schools.map((s) => (
                <li key={s}>
                  <div className="mb-1 flex items-center justify-between font-mono text-[11px]">
                    <span className={activeSite === s ? "text-alert" : "text-text"}>{s}</span>
                    <span className="text-muted tabular-nums">{siteStats[s].attacks}</span>
                  </div>
                  <div className="track-hatch h-2 overflow-hidden rounded-full">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(siteStats[s].attacks / perSiteMax) * 100}%`,
                        background: activeSite === s
                          ? "linear-gradient(90deg, color-mix(in srgb, var(--alert) 45%, var(--panel)), var(--alert))"
                          : "linear-gradient(90deg, color-mix(in srgb, var(--steel) 40%, var(--panel)), var(--steel))",
                        boxShadow: `0 0 10px color-mix(in srgb, ${activeSite === s ? "var(--alert)" : "var(--steel)"} 60%, transparent)`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1">
            <LegendLine label="Ethernet" dashed={false} />
            <LegendLine label="Série (V.35)" dashed />
          </div>
          <p className="px-1 font-mono text-[10px] leading-relaxed text-muted/70">
            Liaisons et plan d’adressage repris du montage Cisco Packet Tracer.
            Fond cartographique : geoBoundaries / OpenStreetMap (ODbL).
          </p>
        </div>
      </div>
    </Panel>
  );
}

/* ── bits ────────────────────────────────────────────────────── */

function FloatingCard({ focus, siteStats }: { focus: PinId | null; siteStats: SiteStats }) {
  const name = focus ? CITY[focus]?.name : null;
  const isHub = focus === "AREF";
  const stat = focus && focus !== "AREF" ? siteStats[focus as Site] : null;

  return (
    <div className="tooltip-glass pointer-events-none absolute bottom-3 left-3 hidden w-[212px] max-w-[calc(100%-1.5rem)] rounded-xl p-3 sm:block">
      <div className="flex items-center gap-2">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--brand-ink)" aria-hidden>
          <circle cx="12" cy="10" r="3" strokeWidth="1.8" />
          <path d="M12 2a8 8 0 0 0-8 8c0 5.4 8 12 8 12s8-6.6 8-12a8 8 0 0 0-8-8Z" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
        <span className="text-[13px] font-semibold text-text">{name ?? "Survolez un site"}</span>
      </div>
      <div className="mt-2.5 space-y-1.5">
        {focus && (
          <>
            <Row label="Sous-réseau" value={SITE_META[focus].subnet} />
            <Row label="Liaison" value={SITE_META[focus].uplink} />
            <div className="my-1.5 border-t border-white/10" />
          </>
        )}
        {isHub ? (
          <p className="font-mono text-[11px] leading-relaxed text-muted">
            Serveur <span className="text-text">SRV-AREF-DB</span> · reçoit le trafic des 3 sites écoles.
          </p>
        ) : stat ? (
          <>
            <Row label="Événements" value={nf.format(stat.total)} />
            <Row label="Signalés" value={nf.format(stat.flagged)} accent="var(--amber)" />
            <Row label="Attaques" value={nf.format(stat.attacks)} accent="var(--alert)" />
          </>
        ) : (
          <p className="font-mono text-[11px] text-muted">Passez la souris sur un point ou attendez un incident.</p>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="flex items-center justify-between font-mono text-[11px]">
      <span className="text-muted">{label}</span>
      <span className="font-medium tabular-nums" style={{ color: accent ?? "var(--text)" }}>{value}</span>
    </div>
  );
}

function LiveIncident({ current }: { current: NetworkEvent | null }) {
  const meta = current?.attackType ? ATTACK_META[current.attackType] : null;
  return (
    <div className="glass-inset rounded-2xl p-4">
      <div className="mb-2.5 flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-alert/60" />
          <span className="pulse-dot relative inline-flex h-2 w-2 rounded-full bg-alert" />
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Incident surveillé</span>
      </div>
      {current && meta ? (
        <div key={current.timestamp + current.source_ip} className="rise-sm space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: `${meta.color}22`, color: meta.color, boxShadow: `0 0 0 1px ${meta.color}55` }}>
              {meta.label}
            </span>
            <span className="font-mono text-[11px] text-muted">{current.site}</span>
          </div>
          <p className="font-mono text-[11px] text-text">{current.source_ip}</p>
          <p className="font-mono text-[10px] text-muted">{current.timestamp} · {current.action}</p>
        </div>
      ) : (
        <p className="font-mono text-[11px] text-muted">Aucun incident.</p>
      )}
    </div>
  );
}

function LegendLine({ label, dashed }: { label: string; dashed: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <svg width="24" height="6" aria-hidden>
        <line x1="0" y1="3" x2="24" y2="3" stroke="var(--brand-ink)" strokeOpacity="0.6" strokeWidth="1.6"
          strokeDasharray={dashed ? "5 4" : undefined} />
      </svg>
      <span className="font-mono text-[10px] text-muted">{label}</span>
    </span>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="h-2 w-2 rounded-full" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
      <span className="font-mono text-[11px] text-muted">{label}</span>
    </span>
  );
}
