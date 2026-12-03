"use client";

import { useState } from "react";
import Image from "next/image";
import { ThemeToggle } from "./ThemeToggle";

interface NavItem {
  id: string;
  label: string;
  target?: string; // element id to scroll to
  icon: React.ReactNode;
  alert?: boolean;
}

const NAV: NavItem[] = [
  {
    id: "overview",
    label: "Vue d’ensemble",
    target: "top",
    icon: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" strokeWidth="1.7" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" strokeWidth="1.7" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" strokeWidth="1.7" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" strokeWidth="1.7" />
      </>
    ),
  },
  {
    id: "charts",
    label: "Analyses",
    target: "charts",
    icon: (
      <>
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" strokeWidth="1.7" strokeLinecap="round" />
      </>
    ),
  },
  {
    id: "map",
    label: "Réseau",
    target: "map",
    icon: (
      <>
        <circle cx="12" cy="10" r="3" strokeWidth="1.7" />
        <path d="M12 2a8 8 0 0 0-8 8c0 5.4 8 12 8 12s8-6.6 8-12a8 8 0 0 0-8-8Z" strokeWidth="1.7" strokeLinejoin="round" />
      </>
    ),
  },
  {
    id: "alerts",
    label: "Journal & alertes",
    target: "table",
    alert: true,
    icon: (
      <>
        <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M13.7 21a2 2 0 0 1-3.4 0" strokeWidth="1.7" strokeLinecap="round" />
      </>
    ),
  },
];

export function Sidebar() {
  const [active, setActive] = useState("overview");

  const go = (item: NavItem) => {
    setActive(item.id);
    if (item.target === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (item.target) {
      document.getElementById(item.target)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <aside className="no-print sticky top-0 z-40 hidden h-screen w-[56px] shrink-0 flex-col items-center gap-1 py-4 sm:flex sm:w-[68px] sidebar-glass">
      {/* Emblem badge */}
      <div className="mb-4 grid h-11 w-11 place-items-center overflow-hidden rounded-2xl bg-white shadow-[0_0_0_1px_rgba(255,255,255,0.15),0_8px_24px_-6px_rgba(124,108,255,0.55)]">
        <Image src="/aref-emblem.png" alt="AREF" width={40} height={33} className="h-auto w-8 object-contain" priority />
      </div>

      <nav className="flex flex-1 flex-col items-center gap-1.5">
        {NAV.map((item) => {
          const on = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => go(item)}
              title={item.label}
              aria-label={item.label}
              className={[
                "group relative grid h-11 w-11 place-items-center rounded-xl transition-colors",
                on
                  ? "nav-active"
                  : "text-sidebar-ink hover:bg-white/5 hover:text-white",
              ].join(" ")}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
                {item.icon}
              </svg>
              {item.alert && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-alert ring-2 ring-sidebar" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="flex flex-col items-center gap-1.5">
        <ThemeToggle />
      </div>
    </aside>
  );
}
