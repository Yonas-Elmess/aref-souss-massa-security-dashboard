import Papa from "papaparse";
import { AttackType, Label, NetworkEvent, Site } from "./types";

function toBool(v: unknown): boolean {
  return String(v).trim().toLowerCase() === "true";
}

function attackTypeFromLabel(label: Label): AttackType | null {
  switch (label) {
    case "attack_bruteforce":
      return "bruteforce";
    case "attack_exfiltration":
      return "exfiltration";
    case "attack_odd_hour":
      return "odd_hour";
    case "attack_portscan":
      return "portscan";
    default:
      return null;
  }
}

/** Parse the raw CSV text into typed, cleaned event rows. */
export function parseEvents(csv: string): NetworkEvent[] {
  const { data } = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: true,
  });

  return data
    .filter((r) => r.timestamp)
    .map((r) => {
      const label = r.label as Label;
      const timestamp = r.timestamp.trim();
      return {
        timestamp,
        date: timestamp.slice(0, 10),
        user: r.user,
        source_ip: r.source_ip,
        site: r.site as Site,
        action: r.action as NetworkEvent["action"],
        destination: r.destination,
        bytes: Number(r.bytes) || 0,
        status: r.status as "success" | "failed",
        label,
        hour: Number(r.hour) || 0,
        isAttack: toBool(r.is_actually_attack),
        attackType: attackTypeFromLabel(label),
        flaggedByRules: toBool(r.flagged_by_rules),
        flaggedByMl: toBool(r.flagged_by_ml_v2),
        flagOddHour: toBool(r.flag_odd_hour),
        flagBruteforce: toBool(r.flag_bruteforce),
        flagExfiltration: toBool(r.flag_exfiltration),
        flagPortscan: toBool(r.flag_portscan),
      } satisfies NetworkEvent;
    });
}
