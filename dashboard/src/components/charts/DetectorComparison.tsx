"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DetectorScore } from "@/lib/stats";
import { useTheme } from "@/lib/theme";
import { TooltipShell } from "./ChartTooltip";

interface Row {
  metric: string;
  Règles: number;
  IA: number;
}

interface TP {
  active?: boolean;
  payload?: { payload: Row }[];
}

function CustomTooltip({ active, payload, rules, ai }: TP & { rules: string; ai: string }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <TooltipShell
      title={d.metric}
      rows={[
        { color: rules, label: "Règles", value: `${d.Règles} %` },
        { color: ai, label: "IA (Isolation Forest)", value: `${d.IA} %` },
      ]}
    />
  );
}

export function DetectorComparison({
  rules,
  ml,
}: {
  rules: DetectorScore;
  ml: DetectorScore;
}) {
  const c = useTheme().palette;
  const RULES = c.signal;
  const AI = c.amber;

  const data: Row[] = [
    {
      metric: "Précision",
      Règles: Math.round(rules.precision * 100),
      IA: Math.round(ml.precision * 100),
    },
    {
      metric: "Rappel",
      Règles: Math.round(rules.recall * 100),
      IA: Math.round(ml.recall * 100),
    },
  ];

  return (
    <div className="px-4 py-5">
      <div className="mb-3 flex items-center gap-5 px-1">
        <Legend color={RULES} label="Règles (4 règles écrites)" />
        <Legend color={AI} label="IA (Isolation Forest v2)" />
      </div>
      <ResponsiveContainer width="100%" height={190}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 44, left: 8, bottom: 0 }}
          barCategoryGap="28%"
          barGap={6}
        >
          <CartesianGrid horizontal={false} stroke={c.grid} strokeDasharray="3 3" />
          <XAxis
            type="number"
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tick={{ fill: c.tick, fontSize: 10, fontFamily: "var(--font-plex-mono)" }}
            tickLine={false}
            axisLine={{ stroke: c.grid }}
            unit=" %"
          />
          <YAxis
            type="category"
            dataKey="metric"
            tick={{ fill: c.text, fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={78}
          />
          <Tooltip content={<CustomTooltip rules={RULES} ai={AI} />} cursor={{ fill: "color-mix(in srgb, var(--steel) 8%, transparent)" }} />
          <Bar dataKey="Règles" fill={RULES} radius={[0, 3, 3, 0]} barSize={16}>
            <LabelList dataKey="Règles" position="right" formatter={(v) => `${v} %`}
              style={{ fill: c.tick, fontSize: 11, fontFamily: "var(--font-plex-mono)" }} />
          </Bar>
          <Bar dataKey="IA" fill={AI} radius={[0, 3, 3, 0]} barSize={16}>
            <LabelList dataKey="IA" position="right" formatter={(v) => `${v} %`}
              style={{ fill: c.tick, fontSize: 11, fontFamily: "var(--font-plex-mono)" }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="mt-3 px-1 font-mono text-[11px] leading-relaxed text-muted">
        Les règles atteignent 100 % car elles ont été écrites en connaissant les
        attaques. L’IA, non supervisée, découvre seule les anomalies — d’où un
        rappel plus faible mais une détection non guidée.
      </p>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: color }} />
      <span className="font-mono text-[11px] text-muted">{label}</span>
    </span>
  );
}
