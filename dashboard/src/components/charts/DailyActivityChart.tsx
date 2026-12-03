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
  const { palette: c, theme } = useTheme();
  // Normal traffic recedes into the violet palette; only attacks stand out.
  const NORMAL = c.brand;
  const FLAGGED = c.alert;
  const dark = theme === "dark";
  return (
    <div className="px-2 pb-3 pt-5">
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 4, right: 16, left: -8, bottom: 0 }} barCategoryGap="28%">
          <defs>
            <linearGradient id="dailyNormal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={dark ? "#9A8CFF" : NORMAL} stopOpacity={dark ? 0.7 : 0.55} />
              <stop offset="100%" stopColor={NORMAL} stopOpacity={dark ? 0.1 : 0.12} />
            </linearGradient>
            <linearGradient id="dailyFlagged" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={FLAGGED} stopOpacity={1} />
              <stop offset="100%" stopColor={FLAGGED} stopOpacity={0.7} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={c.grid} strokeDasharray="2 6" />
          <XAxis
            dataKey="label"
            tick={{ fill: c.tick, fontSize: 10, fontFamily: "var(--font-plex-mono)" }}
            tickLine={false}
            axisLine={false}
            interval={3}
            height={28}
            tickMargin={10}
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
            cursor={{ fill: dark ? "rgba(124,108,255,0.10)" : "rgba(106,88,245,0.07)", radius: 6 }}
          />
          <Bar dataKey="normal" stackId="d" fill="url(#dailyNormal)" radius={[3, 3, 0, 0]} />
          <Bar dataKey="flagged" stackId="d" fill="url(#dailyFlagged)" radius={[5, 5, 0, 0]} className="glow-alert" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
