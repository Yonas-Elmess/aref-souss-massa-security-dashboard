export type Site = "Agadir" | "Inezgane" | "Taroudant";

export type ActionType = "login" | "logout" | "file_access" | "port_probe";

export type AttackType =
  | "bruteforce"
  | "exfiltration"
  | "odd_hour"
  | "portscan";

export type Label =
  | "normal"
  | "attack_bruteforce"
  | "attack_exfiltration"
  | "attack_odd_hour"
  | "attack_portscan";

/** One parsed row of network_events_full_analysis.csv. */
export interface NetworkEvent {
  timestamp: string; // "2026-03-04 15:39:36"
  date: string; // "2026-03-04" (derived)
  user: string;
  source_ip: string;
  site: Site;
  action: ActionType;
  destination: string;
  bytes: number;
  status: "success" | "failed";
  label: Label;

  hour: number;
  isAttack: boolean; // is_actually_attack
  attackType: AttackType | null; // derived from label

  flaggedByRules: boolean; // flagged_by_rules
  flaggedByMl: boolean; // flagged_by_ml_v2 (the final ML model)

  // individual rule flags (kept for potential drill-down)
  flagOddHour: boolean;
  flagBruteforce: boolean;
  flagExfiltration: boolean;
  flagPortscan: boolean;
}

export const ATTACK_META: Record<
  AttackType,
  { label: string; color: string; short: string }
> = {
  bruteforce: { label: "Force brute", color: "#F2506B", short: "BF" },
  exfiltration: { label: "Exfiltration de données", color: "#F0A63A", short: "EXF" },
  odd_hour: { label: "Accès à heure inhabituelle", color: "#5B8CFF", short: "HI" },
  portscan: { label: "Balayage de ports", color: "#22D3EE", short: "SCAN" },
};

export const SITES: Site[] = ["Agadir", "Inezgane", "Taroudant"];
