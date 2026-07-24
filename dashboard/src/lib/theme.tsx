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
    grid: "#E9EBE3",
    tick: "#9098A4",
    panel: "#FFFFFF",
    bg: "#ECEEE8",
    text: "#14171C",
    muted: "#6B7280",
    border: "#E4E6DE",
    alert: "#E5484D",
    signal: "#1F9D57",
    steel: "#3B82D6",
    amber: "#D98A0B",
    brand: "#C79A2C",
  },
  dark: {
    grid: "#232838",
    tick: "#8B94A7",
    panel: "#12161F",
    bg: "#0B0E14",
    text: "#E4E7EC",
    muted: "#8B94A7",
    border: "#232838",
    alert: "#E5484D",
    signal: "#3DD68C",
    steel: "#4C9FE5",
    amber: "#E5A73D",
    brand: "#E5A73D",
  },
};

interface ThemeCtx {
  theme: Theme;
  toggle: () => void;
  palette: ChartPalette;
}

const Ctx = createContext<ThemeCtx>({
  theme: "light",
  toggle: () => {},
  palette: CHART.light,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  // Restore the saved preference on mount and apply it to <html>.
  useEffect(() => {
    let saved: Theme = "light";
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
