"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Theme = "light" | "dark";

/** Chart color palettes per theme — recharts needs concrete hex values,
 *  so we resolve them from the active theme rather than CSS variables. */
export interface ChartPalette {
  grid: string;
  tick: string;
  panel: string;
  bg: string;
  text: string;
  muted: string;
  border: string;
  alert: string;
  signal: string;
  steel: string;
  amber: string;
  brand: string;
}

export const CHART: Record<Theme, ChartPalette> = {
  light: {
    grid: "#ECEDF6",
    tick: "#8C91AE",
    panel: "#FFFFFF",
    bg: "#F2F3FA",
    text: "#12142B",
    muted: "#61668A",
    border: "#E3E5F2",
    alert: "#E5484D",
    signal: "#1F9D57",
    steel: "#3B6FD6",
    amber: "#D98A0B",
    brand: "#6A58F5",
  },
  dark: {
    grid: "#1A1F48",
    tick: "#7F86AD",
    panel: "#0E1231",
    bg: "#070A1F",
    text: "#E7E9F7",
    muted: "#8A90B8",
    border: "#1D2252",
    alert: "#F2506B",
    signal: "#3DD68C",
    steel: "#5B8CFF",
    amber: "#F0A63A",
    brand: "#7C6CFF",
  },
};

interface ThemeCtx {
  theme: Theme;
  toggle: () => void;
  palette: ChartPalette;
}

const Ctx = createContext<ThemeCtx>({
  theme: "dark",
  toggle: () => {},
  palette: CHART.dark,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");

  // Restore the saved preference on mount and apply it to <html>.
  useEffect(() => {
    let saved: Theme = "dark";
    try {
      const ls = localStorage.getItem("aref-theme");
      if (ls === "dark" || ls === "light") saved = ls;
    } catch {}
    document.documentElement.dataset.theme = saved;
    setTheme(saved);
  }, []);

  const toggle = () =>
    setTheme((t) => {
      const next: Theme = t === "light" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("aref-theme", next);
      } catch {}
      return next;
    });

  return (
    <Ctx.Provider value={{ theme, toggle, palette: CHART[theme] }}>
      {children}
    </Ctx.Provider>
  );
}

export const useTheme = () => useContext(Ctx);
