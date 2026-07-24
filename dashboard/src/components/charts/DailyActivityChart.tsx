"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DailyPoint } from "@/lib/stats";
import { useTheme } from "@/lib/theme";
import { fr, TooltipShell } from "./ChartTooltip";

interface TP {
  active?: boolean;
  payload?: { payload: DailyPoint }[];
}

function CustomTooltip({ active, payload, normal, flagged }: TP & { normal: string; flagged: string }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <TooltipShell
      title={d.label}
      rows={[
        { color: normal, label: "Normaux", value: fr(d.normal) },
        { color: flagged, label: "Signalés", value: fr(d.flagged) },
      ]}
      footer={`${fr(d.total)} événements au total`}
    />
  );
}

export function DailyActivityChart({ data }: { data: DailyPoint[] }) {
  const c = useTheme().palette;
  const NORMAL = c.signal;
  const FLAGGED = c.alert;
  return (
    <div className="px-2 pb-3 pt-4">
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 4, right: 12, left: -8, bottom: 4 }} barCategoryGap="18%">
          <CartesianGrid vertical={false} stroke={c.grid} strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            tick={{ fill: c.tick, fontSize: 10, fontFamily: "var(--font-plex-mono)" }}
            tickLine={false}
            axisLine={{ stroke: c.grid }}
            interval="preserveStartEnd"
            minTickGap={18}
            angle={-35}
            textAnchor="end"
            height={44}
          />
          <YAxis
            tick={{ fill: c.tick, fontSize: 10, fontFamily: "var(--font-plex-mono)" }}
            tickLine={false}
            axisLine={false}
            width={38}
            allowDecimals={false}
          />
          <Tooltip
            content={<CustomTooltip normal={NORMAL} flagged={FLAGGED} />}
            cursor={{ fill: "color-mix(in srgb, var(--steel) 8%, transparent)" }}
          />
          <Bar dataKey="normal" stackId="d" fill={NORMAL} fillOpacity={0.55} radius={[0, 0, 0, 0]} />
          <Bar dataKey="flagged" stackId="d" fill={FLAGGED} radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
