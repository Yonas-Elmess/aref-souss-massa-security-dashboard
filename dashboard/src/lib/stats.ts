import { AttackType, ATTACK_META, NetworkEvent } from "./types";

export interface DetectorScore {
  precision: number; // 0..1
  recall: number; // 0..1
  truePositives: number;
  falsePositives: number;
  falseNegatives: number;
}

export interface DailyPoint {
  date: string; // "2026-03-04"
  label: string; // "Mar 04" for axis
  normal: number;
  flagged: number;
  total: number;
}

export interface HourPoint {
  hour: number;
  label: string; // "08h"
  events: number;
}

export interface AttackSlice {
  type: AttackType;
  label: string;
  color: string;
  count: number;
}

export interface DashboardStats {
  totalEvents: number;
  flaggedByRules: number;
  flaggedByMl: number;
  totalAttacks: number;
  attackTypesDetected: number;
  daily: DailyPoint[];
  hourly: HourPoint[];
  attackSlices: AttackSlice[];
  rulesScore: DetectorScore;
  mlScore: DetectorScore;
  dateRange: { start: string; end: string; days: number };
}

function score(
  events: NetworkEvent[],
  predicate: (e: NetworkEvent) => boolean,
): DetectorScore {
  let tp = 0,
    fp = 0,
    fn = 0;
  for (const e of events) {
    const flagged = predicate(e);
    if (flagged && e.isAttack) tp++;
    else if (flagged && !e.isAttack) fp++;
    else if (!flagged && e.isAttack) fn++;
  }
  return {
    truePositives: tp,
    falsePositives: fp,
    falseNegatives: fn,
    precision: tp + fp === 0 ? 0 : tp / (tp + fp),
    recall: tp + fn === 0 ? 0 : tp / (tp + fn),
  };
}

const MONTHS_SHORT = [
  "janv.", "févr.", "mars", "avr.", "mai", "juin",
  "juil.", "août", "sept.", "oct.", "nov.", "déc.",
];

function shortDate(iso: string): string {
  // iso = "2026-03-04"
  const [, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS_SHORT[Number(m) - 1]}`;
}

export function computeStats(events: NetworkEvent[]): DashboardStats {
  const totalEvents = events.length;
  const flaggedByRules = events.filter((e) => e.flaggedByRules).length;
  const flaggedByMl = events.filter((e) => e.flaggedByMl).length;
  const attacks = events.filter((e) => e.isAttack);

  // Daily aggregation
  const dailyMap = new Map<string, DailyPoint>();
  for (const e of events) {
    let p = dailyMap.get(e.date);
    if (!p) {
      p = { date: e.date, label: shortDate(e.date), normal: 0, flagged: 0, total: 0 };
      dailyMap.set(e.date, p);
    }
    p.total++;
    // "flagged" for the chart = flagged by either detector (union),
    // so the operator sees everything that drew attention.
    if (e.flaggedByRules || e.flaggedByMl) p.flagged++;
    else p.normal++;
  }
  const daily = [...dailyMap.values()].sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  // Hourly aggregation (0..23, always present so the curve is continuous)
  const hourCounts = new Array(24).fill(0);
  for (const e of events) hourCounts[e.hour]++;
  const hourly: HourPoint[] = hourCounts.map((events, hour) => ({
    hour,
    label: `${String(hour).padStart(2, "0")}h`,
    events,
  }));

  // Attack-type breakdown
  const typeCounts = new Map<AttackType, number>();
  for (const e of attacks) {
    if (e.attackType)
      typeCounts.set(e.attackType, (typeCounts.get(e.attackType) ?? 0) + 1);
  }
  const attackSlices: AttackSlice[] = (
    Object.keys(ATTACK_META) as AttackType[]
  ).map((type) => ({
    type,
    label: ATTACK_META[type].label,
    color: ATTACK_META[type].color,
    count: typeCounts.get(type) ?? 0,
  }));

  const dates = daily.map((d) => d.date);
  const start = dates[0] ?? "";
  const end = dates[dates.length - 1] ?? "";
  // Calendar span (inclusive), so weekends without traffic still count
  // toward the monitored period — matches the "30 days" framing.
  const spanDays =
    start && end
      ? Math.round(
          (Date.parse(end) - Date.parse(start)) / 86_400_000,
        ) + 1
      : dates.length;
  const dateRange = { start, end, days: spanDays };

  return {
    totalEvents,
    flaggedByRules,
    flaggedByMl,
    totalAttacks: attacks.length,
    attackTypesDetected: [...typeCounts.keys()].length,
    daily,
    hourly,
    attackSlices,
    rulesScore: score(events, (e) => e.flaggedByRules),
    mlScore: score(events, (e) => e.flaggedByMl),
    dateRange,
  };
}
