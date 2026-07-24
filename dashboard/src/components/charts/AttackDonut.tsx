"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { AttackSlice } from "@/lib/stats";
import { useTheme } from "@/lib/theme";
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
  const panel = useTheme().palette.panel;

  return (
    <div className="flex flex-col items-center gap-4 px-5 py-5 sm:flex-row sm:items-center sm:gap-6">
      <div className="relative h-[180px] w-[180px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="label"
              innerRadius={58}
              outerRadius={82}
              paddingAngle={2}
              stroke={panel}
              strokeWidth={2}
              startAngle={90}
              endAngle={-270}
            >
              {data.map((d) => (
                <Cell key={d.type} fill={d.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip total={total} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-[28px] font-semibold leading-none text-text tabular-nums">
            {fr(total)}
          </span>
          <span className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">
            événements
          </span>
        </div>
      </div>

      <ul className="w-full space-y-2.5">
        {data.map((d) => {
          const share = total ? ((d.count / total) * 100).toFixed(0) : "0";
          return (
            <li key={d.type} className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: d.color }} />
              <span className="text-xs text-text">{d.label}</span>
              <span className="ml-auto font-mono text-xs text-muted tabular-nums">
                {fr(d.count)}
                <span className="ml-2 text-muted/60">{share} %</span>
              </span>
            </li>
          );
        })}
        <li className="border-t border-border pt-2.5">
          <p className="font-mono text-[10px] leading-relaxed text-muted/70">
            6 intrusions par type. Une seule intrusion génère plusieurs
            événements (un balayage = 10–20 sondes), d’où l’écart des décomptes.
          </p>
        </li>
      </ul>
    </div>
  );
}
