"use client";

import Image from "next/image";
import { DashboardStats } from "@/lib/stats";
import { usePrint } from "@/lib/print";
import { useTheme } from "@/lib/theme";

const MONTHS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

function fmt(iso: string): string {
  if (!iso) return "—";
  const [, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]}`;
}

export function Header({ stats }: { stats: DashboardStats }) {
  const { start, end, days } = stats.dateRange;
  const { printReport } = usePrint();
  const { theme, toggle } = useTheme();

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <header className="px-6 pt-6 no-print lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        {/* Title lockup */}
        <div className="flex min-w-0 items-start gap-3">
          {/* Emblem — only shown on mobile, where the sidebar is hidden */}
          <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-white shadow-[var(--shadow-sm)] sm:hidden">
            <Image src="/aref-emblem.png" alt="AREF" width={36} height={30} className="h-auto w-7 object-contain" priority />
          </div>
          <div className="min-w-0">
            <h1 className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[21px] font-bold leading-tight tracking-tight text-text sm:text-[26px] lg:text-[30px]">
              Supervision <span className="mark text-[color:var(--brand-ink)]">Sécurité</span> Réseau
              <ShieldGlyph />
            </h1>
            <p className="mt-1 text-[12.5px] text-muted sm:text-[13px]">
              Visibilité temps réel sur les accès, les risques et l’activité du réseau · AREF Souss-Massa
            </p>
          </div>
        </div>

        {/* Right cluster */}
        <div className="flex items-center gap-2.5">
          <StatusPill />
          {/* Theme toggle — only on mobile (it lives in the sidebar on ≥sm) */}
          <div className="sm:hidden">
            <IconButton label={theme === "dark" ? "Passer en clair" : "Passer en sombre"} onClick={toggle}>
              {theme === "dark" ? (
                <>
                  <circle cx="12" cy="12" r="4.5" strokeWidth="1.7" />
                  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeWidth="1.7" strokeLinecap="round" />
                </>
              ) : (
                <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8Z" strokeWidth="1.7" strokeLinejoin="round" />
              )}
            </IconButton>
          </div>
          <IconButton label="Rechercher" onClick={() => scrollTo("table")}>
            <circle cx="11" cy="11" r="7" strokeWidth="1.8" />
            <path d="m20 20-3.2-3.2" strokeWidth="1.8" strokeLinecap="round" />
          </IconButton>
          <IconButton label="Alertes" onClick={() => scrollTo("table")}>
            <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M13.7 21a2 2 0 0 1-3.4 0" strokeWidth="1.8" strokeLinecap="round" />
          </IconButton>
        </div>
      </div>

      {/* Action chips */}
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <button
          onClick={printReport}
          className="flex items-center gap-2 rounded-xl border border-[color:var(--brand)] bg-[color:var(--highlight)] px-3.5 py-2 text-[13px] font-semibold text-[color:var(--brand-ink)] shadow-[var(--shadow-sm)] transition-opacity hover:opacity-85"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
            <path d="M6 9V3h12v6M6 18H4v-6h16v6h-2" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="7" y="14" width="10" height="7" rx="1" strokeWidth="1.7" />
          </svg>
          Imprimer / PDF
        </button>

        <a
          href="/network_events_full_analysis.csv"
          download="aref_analyse_reseau.csv"
          className="flex items-center gap-2 rounded-xl border border-border bg-panel px-3.5 py-2 text-[13px] font-medium text-text shadow-[var(--shadow-sm)] transition-colors hover:border-border-strong"
        >
          <Ico><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 21h16" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></Ico>
          Exporter les données (CSV)
        </a>

        <Chip>
          <Ico><rect x="3" y="4" width="18" height="17" rx="2.5" strokeWidth="1.7" /><path d="M3 9h18M8 2v4M16 2v4" strokeWidth="1.7" strokeLinecap="round" /></Ico>
          {fmt(start)} — {fmt(end)} · {days} jours
        </Chip>

        <button
          onClick={() => scrollTo("table")}
          className="flex items-center gap-2 rounded-xl border border-border bg-panel px-3.5 py-2 text-[13px] font-medium text-text shadow-[var(--shadow-sm)] transition-colors hover:border-border-strong"
        >
          <Ico><path d="M10.3 3.2 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.2a2 2 0 0 0-3.4 0Z" strokeWidth="1.7" strokeLinejoin="round" /><path d="M12 9v4M12 17v.5" strokeWidth="1.7" strokeLinecap="round" /></Ico>
          Voir les alertes
        </button>

        <Chip>
          <Ico><circle cx="12" cy="10" r="3" strokeWidth="1.7" /><path d="M12 2a8 8 0 0 0-8 8c0 5.4 8 12 8 12s8-6.6 8-12a8 8 0 0 0-8-8Z" strokeWidth="1.7" strokeLinejoin="round" /></Ico>
          4 sites supervisés
        </Chip>
      </div>
    </header>
  );
}

/* ── bits ────────────────────────────────────────────────────── */

function ShieldGlyph() {
  return (
    <span className="grid h-7 w-7 place-items-center rounded-lg bg-[color:var(--highlight)]">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--brand-ink)" aria-hidden>
        <path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.4 7.5 9.8 4.3-1.4 7.5-5.2 7.5-9.8v-6L12 2.5Z" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="m8.6 12 2.2 2.2 4.6-4.6" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function StatusPill() {
  return (
    <span className="flex items-center gap-2 rounded-xl border border-border bg-panel px-3 py-2 shadow-[var(--shadow-sm)]">
      <span className="relative flex h-2 w-2">
        <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-signal/60" />
        <span className="pulse-dot relative inline-flex h-2 w-2 rounded-full bg-signal" />
      </span>
      <span className="hidden text-[12px] font-medium text-signal sm:inline">Supervision active</span>
    </span>
  );
}

function IconButton({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-panel text-muted shadow-[var(--shadow-sm)] transition-colors hover:border-border-strong hover:text-text"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

function Ico({ children }: { children: React.ReactNode }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden className="text-muted">
      {children}
    </svg>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-2 rounded-xl border border-border bg-panel px-3.5 py-2 text-[13px] font-medium text-text shadow-[var(--shadow-sm)]">
      {children}
    </span>
  );
}
