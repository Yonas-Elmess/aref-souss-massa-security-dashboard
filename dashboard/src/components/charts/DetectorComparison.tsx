"use client";

import { DetectorScore } from "@/lib/stats";
import { useTheme } from "@/lib/theme";

/** Rules vs. AI as two "risk-style" groups: one hatched track per detector,
 *  filled to its score. Values are printed, so no tooltip is needed. */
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

  const groups = [
    {
      metric: "Précision",
      hint: "Part des alertes qui sont de vraies attaques",
      rows: [
        { label: "Règles", value: Math.round(rules.precision * 100), color: RULES },
        { label: "IA", value: Math.round(ml.precision * 100), color: AI },
      ],
    },
    {
      metric: "Rappel",
      hint: "Part des attaques réellement détectées",
      rows: [
        { label: "Règles", value: Math.round(rules.recall * 100), color: RULES },
        { label: "IA", value: Math.round(ml.recall * 100), color: AI },
      ],
    },
  ];

  return (
    <div className="px-5 py-6">
      <div className="mb-5 flex flex-wrap items-center gap-5">
        <Legend color={RULES} label="Règles (4 règles écrites)" />
        <Legend color={AI} label="IA (Isolation Forest v2)" />
      </div>

      <div className="space-y-6">
        {groups.map((g) => (
          <div key={g.metric}>
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <span className="text-[14px] font-medium text-text">{g.metric}</span>
              <span className="truncate text-[11px] text-muted">{g.hint}</span>
            </div>
            <div className="space-y-2.5">
              {g.rows.map((r) => (
                <div key={r.label} className="flex items-center gap-3">
                  <span className="w-12 shrink-0 font-mono text-[11px] text-muted">{r.label}</span>
                  <div className="track-hatch h-2.5 flex-1 overflow-hidden rounded-full">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${r.value}%`,
                        background: `linear-gradient(90deg, color-mix(in srgb, ${r.color} 40%, var(--panel)), ${r.color})`,
                        boxShadow: `0 0 12px color-mix(in srgb, ${r.color} 65%, transparent)`,
                      }}
                    />
                  </div>
                  <span className="w-12 shrink-0 text-right font-mono text-[13px] font-medium text-text tabular-nums">
                    {r.value} %
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-6 border-t border-border pt-3 font-mono text-[11px] leading-relaxed text-muted">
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
      <span className="h-2 w-2 rounded-full" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
      <span className="font-mono text-[11px] text-muted">{label}</span>
    </span>
  );
}
