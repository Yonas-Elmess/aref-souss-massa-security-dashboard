"use client";

import { useEffect, useMemo, useState } from "react";
import { parseEvents } from "./parse";
import { computeStats, DashboardStats } from "./stats";
import { NetworkEvent } from "./types";

const CSV_URL = "/network_events_full_analysis.csv";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; events: NetworkEvent[]; stats: DashboardStats };

export function useEvents(): LoadState {
  const [csv, setCsv] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(CSV_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading event log`);
        return res.text();
      })
      .then((text) => {
        if (!cancelled) setCsv(text);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message ?? "Failed to load event log");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const parsed = useMemo(() => {
    if (!csv) return null;
    const events = parseEvents(csv);
    return { events, stats: computeStats(events) };
  }, [csv]);

  if (error) return { status: "error", message: error };
  if (!parsed || parsed.events.length === 0) return { status: "loading" };
  return { status: "ready", events: parsed.events, stats: parsed.stats };
}
