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
  const { palette: c, theme } = useTheme();
  const STEEL = c.brand;
  const dark = theme === "dark";
  return (
    <div className="px-2 pb-3 pt-4">
      <div className="mb-1 flex items-center justify-end gap-4 px-3">
        <span className="flex items-center gap-2">
          <span
            className="h-2.5 w-5 rounded-[3px]"
            style={{ background: "repeating-linear-gradient(135deg, color-mix(in srgb, var(--alert) 55%, transparent) 0 2px, transparent 2px 5px)" }}
          />
          <span className="font-mono text-[11px] text-muted">Heures inhabituelles (00h–05h)</span>
        </span>
      </div>
      <ResponsiveContainer width="100%" height={230}>
        <AreaChart data={data} margin={{ top: 6, right: 14, left: -8, bottom: 4 }}>
          <defs>
            <linearGradient id="hourFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={STEEL} stopOpacity={dark ? 0.45 : 0.28} />
              <stop offset="100%" stopColor={STEEL} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="hourStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={c.steel} />
              <stop offset="55%" stopColor={STEEL} />
              <stop offset="100%" stopColor={dark ? "#C4BBFF" : STEEL} />
            </linearGradient>
            <pattern id="oddHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" fill={c.alert} fillOpacity={0.05} />
              <line x1="0" y1="0" x2="0" y2="6" stroke={c.alert} strokeOpacity={0.35} strokeWidth="1.5" />
            </pattern>
          </defs>
          <CartesianGrid vertical={false} stroke={c.grid} strokeDasharray="2 6" />
          <ReferenceArea x1="00h" x2="04h" fill="url(#oddHatch)" fillOpacity={1} />
          <XAxis
            dataKey="label"
            tick={{ fill: c.tick, fontSize: 10, fontFamily: "var(--font-plex-mono)" }}
            tickLine={false}
            axisLine={false}
            interval={1}
            tickMargin={8}
          />
          <YAxis
            tick={{ fill: c.tick, fontSize: 10, fontFamily: "var(--font-plex-mono)" }}
            tickLine={false}
            axisLine={false}
            width={38}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip steel={STEEL} />} cursor={{ stroke: STEEL, strokeOpacity: 0.5, strokeDasharray: "3 4" }} />
          <Area
            type="monotone"
            dataKey="events"
            stroke="url(#hourStroke)"
            strokeWidth={2.5}
            fill="url(#hourFill)"
            dot={false}
            className="glow-line"
            activeDot={{ r: 5, fill: "#FFFFFF", stroke: STEEL, strokeWidth: 3 }}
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
