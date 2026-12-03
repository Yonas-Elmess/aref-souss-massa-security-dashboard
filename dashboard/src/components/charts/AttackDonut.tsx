"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { AttackSlice } from "@/lib/stats";
import { fr, TooltipShell } from "./ChartTooltip";

interface TP {
  active?: boolean;
  payload?: { payload: AttackSlice }[];
}

function CustomTooltip({ active, payload, total }: TP & { total: number }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const share = total ? ((d.count / total) * 100).toFixed(0) : "0";
  return (
    <TooltipShell
      title={d.label}
      rows={[{ color: d.color, label: "Événements", value: fr(d.count) }]}
      footer={`${share} % des événements d’attaque`}
    />
  );
}

export function AttackDonut({ data }: { data: AttackSlice[] }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  const max = Math.max(1, ...data.map((d) => d.count));
  const ordered = [...data].sort((a, b) => b.count - a.count);

  return (
    <div className="flex flex-col items-center gap-6 px-5 py-6 sm:flex-row sm:items-center">
      {/* Ring with a faint full track behind the slices */}
      <div className="relative h-[184px] w-[184px] shrink-0">
        <div
          className="absolute inset-[6px] rounded-full"
          style={{ boxShadow: "inset 0 0 0 16px color-mix(in srgb, var(--text) 5%, transparent)" }}
        />
        <div
          className="absolute inset-[34px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(124,108,255,0.18), transparent 70%)" }}
        />
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={ordered}
              dataKey="count"
              nameKey="label"
              innerRadius={70}
              outerRadius={86}
              paddingAngle={4}
              cornerRadius={6}
              stroke="none"
              startAngle={90}
              endAngle={-270}
              className="glow-ring"
            >
              {ordered.map((d) => (
                <Cell key={d.type} fill={d.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip total={total} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="num-grad text-[34px] font-semibold leading-none tracking-tight tabular-nums">
            {fr(total)}
          </span>
          <span className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            événements
          </span>
        </div>
      </div>

      {/* Risk-style bars: count on a hatched track */}
      <div className="w-full space-y-4">
        {ordered.map((d) => {
          const share = total ? ((d.count / total) * 100).toFixed(0) : "0";
          return (
            <div key={d.type}>
              <div className="mb-1.5 flex items-baseline justify-between">
                <span className="text-[13px] text-text">{d.label}</span>
                <span className="font-mono text-[13px] text-text tabular-nums">
                  {fr(d.count)}
                  <span className="ml-2 text-[11px] text-muted">{share} %</span>
                </span>
              </div>
              <div className="track-hatch h-2 overflow-hidden rounded-full">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(3, (d.count / max) * 100)}%`,
                    background: `linear-gradient(90deg, color-mix(in srgb, ${d.color} 45%, var(--panel)), ${d.color})`,
                    boxShadow: `0 0 10px color-mix(in srgb, ${d.color} 70%, transparent)`,
                  }}
                />
              </div>
            </div>
          );
        })}
        <p className="border-t border-border pt-3 font-mono text-[10px] leading-relaxed text-muted">
          6 intrusions par type. Une seule intrusion génère plusieurs
          événements (un balayage = 10–20 sondes), d’où l’écart des décomptes.
        </p>
      </div>
    </div>
  );
}
