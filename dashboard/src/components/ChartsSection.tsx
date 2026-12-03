import { DashboardStats } from "@/lib/stats";
import { Panel } from "./Panel";
import { DailyActivityChart } from "./charts/DailyActivityChart";
import { AttackDonut } from "./charts/AttackDonut";
import { DetectorComparison } from "./charts/DetectorComparison";
import { HourOfDayChart } from "./charts/HourOfDayChart";

export function ChartsSection({ stats }: { stats: DashboardStats }) {
  return (
    <div className="space-y-6">
      {/* Row 1 — daily activity, full width */}
      <Panel
        title="Activité quotidienne"
        subtitle="Événements normaux vs. signalés · 30 jours"
        right={
          <div className="flex items-center gap-4">
            <LegendDot color="var(--signal)" label="Normaux" faded />
            <LegendDot color="var(--alert)" label="Signalés" />
          </div>
        }
      >
        <DailyActivityChart data={stats.daily} />
      </Panel>

      {/* Row 2 — attack breakdown + detector comparison */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel
          title="Répartition des attaques"
          subtitle="Par type · décompte par événement"
        >
          <AttackDonut data={stats.attackSlices} />
        </Panel>

        <Panel
          title="Règles vs. IA"
          subtitle="Précision et rappel comparés"
        >
          <DetectorComparison rules={stats.rulesScore} ml={stats.mlScore} />
        </Panel>
      </div>

      {/* Row 3 — hour-of-day curve, full width */}
      <Panel
        title="Activité par heure"
        subtitle="Distribution horaire sur 24 h"
      >
        <HourOfDayChart data={stats.hourly} />
      </Panel>
    </div>
  );
}

function LegendDot({
  color,
  label,
  faded,
}: {
  color: string;
  label: string;
  faded?: boolean;
}) {
  return (
    <span className="flex items-center gap-2">
      <span
        className="h-2 w-2 rounded-full"
        style={{ background: color, opacity: faded ? 0.7 : 1, boxShadow: `0 0 8px ${color}` }}
      />
      <span className="font-mono text-[11px] text-muted">{label}</span>
    </span>
  );
}
