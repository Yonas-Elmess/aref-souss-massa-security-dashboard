"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { NetworkEvent } from "./types";

/** Deterministic (seeded) shuffle so the "live" feed interleaves sites
 *  lively but identically on every load — no hydration surprises. */
function seededShuffle<T>(arr: T[], seed = 1337): T[] {
  const a = [...arr];
  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export interface FeedState {
  current: NetworkEvent | null;
  tick: number; // increments every emission — use as a pulse key
  recent: NetworkEvent[]; // most-recent-first, small window
}

/** Simulates a live SOC feed: emits one attack event per interval,
 *  cycling forever through a shuffled sequence of the real attacks. */
export function useAttackFeed(
  events: NetworkEvent[],
  intervalMs = 2600,
): FeedState {
  const sequence = useMemo(
    () => seededShuffle(events.filter((e) => e.isAttack)),
    [events],
  );

  const [idx, setIdx] = useState(0);
  const [tick, setTick] = useState(0);
  const recentRef = useRef<NetworkEvent[]>([]);

  useEffect(() => {
    if (sequence.length === 0) return;
    const id = setInterval(() => {
      setIdx((i) => (i + 1) % sequence.length);
      setTick((t) => t + 1);
    }, intervalMs);
    return () => clearInterval(id);
  }, [sequence, intervalMs]);

  const current = sequence.length ? sequence[idx] : null;

  // Maintain a small rolling window of recent emissions.
  if (current && recentRef.current[0] !== current) {
    recentRef.current = [current, ...recentRef.current].slice(0, 5);
  }

  return { current, tick, recent: recentRef.current };
}
