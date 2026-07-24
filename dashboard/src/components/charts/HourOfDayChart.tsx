"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { HourPoint } from "@/lib/stats";
import { useTheme } from "@/lib/theme";
import { fr, TooltipShell } from "./ChartTooltip";

interface TP {
  active?: boolean;
  payload?: { payload: HourPoint }[];
}

function CustomTooltip({ active, payload, steel }: TP & { steel: string }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const odd = d.hour >= 0 && d.hour < 5;
  return (
    <TooltipShell
      title={`${String(d.hour).padStart(2, "0")}h00 — ${String(d.hour).padStart(2, "0")}h59`}
      rows={[{ color: steel, label: "Événements", value: fr(d.events) }]}
      footer={odd ? "Plage d’heures inhabituelles (00h–05h)" : undefined}
    />
  );
}

export function HourOfDayChart({ data }: { data: HourPoint[] }) {
  const c = useTheme().palette;
  const STEEL = c.steel;
  return (
    <div className="px-2 pb-3 pt-4">
      <div className="mb-1 flex items-center justify-end gap-4 px-3">
        <span className="flex items-center gap-2">
          <span className="h-2 w-4 rounded-[2px] bg-alert/25" />
          <span className="font-mono text-[11px] text-muted">Heures inhabituelles (00h–05h)</span>
        </span>
      </div>
      <ResponsiveContainer width="100%" height={230}>
        <AreaChart data={data} margin={{ top: 6, right: 14, left: -8, bottom: 4 }}>
          <defs>
            <linearGradient id="hourFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={STEEL} stopOpacity={0.35} />
              <stop offset="100%" stopColor={STEEL} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={c.grid} strokeDasharray="3 3" />
          <ReferenceArea x1="00h" x2="04h" fill={c.alert} fillOpacity={0.07} />
          <XAxis
            dataKey="label"
            tick={{ fill: c.tick, fontSize: 10, fontFamily: "var(--font-plex-mono)" }}
            tickLine={false}
            axisLine={{ stroke: c.grid }}
            interval="preserveStartEnd"
            minTickGap={12}
          />
          <YAxis
            tick={{ fill: c.tick, fontSize: 10, fontFamily: "var(--font-plex-mono)" }}
            tickLine={false}
            axisLine={false}
            width={38}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip steel={STEEL} />} cursor={{ stroke: c.steel, strokeDasharray: "3 3" }} />
          <Area
            type="monotone"
            dataKey="events"
            stroke={STEEL}
            strokeWidth={2}
            fill="url(#hourFill)"
            dot={false}
            activeDot={{ r: 4, fill: STEEL, stroke: c.panel, strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
      <p className="mt-1 px-3 font-mono text-[11px] leading-relaxed text-muted">
        Le trafic légitime suit les heures scolaires (08h–17h). Toute activité
        nocturne tranche nettement avec cette courbe.
      </p>
    </div>
  );
}
