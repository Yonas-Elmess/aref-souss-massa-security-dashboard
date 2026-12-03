"use client";

import { useMemo, useState } from "react";
import {
  AttackType,
  ATTACK_META,
  NetworkEvent,
  Site,
  SITES,
} from "@/lib/types";
import { Panel } from "./Panel";
import { usePrint } from "@/lib/print";

const nf = new Intl.NumberFormat("fr-FR");
const PAGE_SIZE = 20;

type SiteFilter = Site | "all";
type TypeFilter = AttackType | "all";

const ACTION_LABEL: Record<NetworkEvent["action"], string> = {
  login: "connexion",
  logout: "déconnexion",
  file_access: "accès fichier",
  port_probe: "sonde port",
};

export function EventTable({ events }: { events: NetworkEvent[] }) {
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [site, setSite] = useState<SiteFilter>("all");
  const [type, setType] = useState<TypeFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const { printing } = usePrint();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events
      .filter((e) => {
        if (onlyFlagged && !(e.flaggedByRules || e.flaggedByMl)) return false;
        if (site !== "all" && e.site !== site) return false;
        if (type !== "all" && e.attackType !== type) return false;
        if (q && !e.user.toLowerCase().includes(q) && !e.source_ip.includes(q))
          return false;
        return true;
      })
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [events, onlyFlagged, site, type, search]);

  // Clamp page when filters shrink the result set.
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  // On paper the whole filtered set is printed — pagination is a screen affordance.
  const rows = printing
    ? filtered
    : filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  const resetPage = () => setPage(0);

  return (
    <Panel
      title="Journal des événements"
      subtitle={`${nf.format(filtered.length)} sur ${nf.format(events.length)} événements`}
      right={<BadgeLegend />}
    >
      {/* Print-only provenance line: what this listing actually contains. */}
      <div className="hidden border-b border-border px-4 py-2 text-[11px] text-muted print:block">
        {nf.format(filtered.length)} événement(s) listé(s) —
        {onlyFlagged ? " uniquement les événements signalés" : " tous les événements"}
        {site !== "all" ? ` · site : ${site}` : " · tous les sites"}
        {type !== "all" ? ` · type : ${ATTACK_META[type].label}` : ""}
        {search.trim() ? ` · recherche : « ${search.trim()} »` : ""}
      </div>

      {/* ── Filter bar ─────────────────────────────────────── */}
      <div className="no-print flex flex-wrap items-center gap-2.5 border-b border-[color:var(--grid)] px-5 py-3.5">
        <Toggle
          active={onlyFlagged}
          onClick={() => {
            setOnlyFlagged((v) => !v);
            resetPage();
          }}
          label="Uniquement signalés"
        />

        <Select
          value={site}
          onChange={(v) => {
            setSite(v as SiteFilter);
            resetPage();
          }}
          options={[
            { value: "all", label: "Tous les sites" },
            ...SITES.map((s) => ({ value: s, label: s })),
          ]}
        />

        <Select
          value={type}
          onChange={(v) => {
            setType(v as TypeFilter);
            resetPage();
          }}
          options={[
            { value: "all", label: "Tous les types" },
            ...(Object.keys(ATTACK_META) as AttackType[]).map((t) => ({
              value: t,
              label: ATTACK_META[t].label,
            })),
          ]}
        />

        <div className="relative ml-auto">
          <svg
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2"
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" aria-hidden
          >
            <circle cx="11" cy="11" r="7" strokeWidth="1.8" />
            <path d="m20 20-3.2-3.2" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              resetPage();
            }}
            placeholder="Utilisateur ou IP…"
            className="field w-52 rounded-lg py-2 pl-8 pr-2.5 font-mono text-xs placeholder:text-muted/60"
          />
        </div>
      </div>

      {/* ── Table ──────────────────────────────────────────── */}
      <div className="thin-scroll overflow-x-auto">
        <table className="w-full border-collapse text-left font-mono text-xs">
          <thead>
            <tr className="text-[10px] uppercase tracking-wider text-muted">
              <Th>Horodatage</Th>
              <Th className="hidden sm:table-cell">Utilisateur</Th>
              <Th>IP source</Th>
              <Th>Site</Th>
              <Th>Action</Th>
              <Th className="hidden text-right sm:table-cell">Octets</Th>
              <Th>Statut</Th>
              <Th className="text-center">Détection</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e, i) => {
              const flagged = e.flaggedByRules || e.flaggedByMl;
              return (
                <tr
                  key={`${e.timestamp}-${e.source_ip}-${i}`}
                  className={[
                    "border-b border-[color:var(--grid)] transition-colors",
                    flagged ? "row-flagged" : "row-hover",
                  ].join(" ")}
                >
                  <Td className="text-muted">{e.timestamp}</Td>
                  <Td className="hidden text-text sm:table-cell">{e.user}</Td>
                  <Td className="text-muted">{e.source_ip}</Td>
                  <Td className="text-text">{e.site}</Td>
                  <Td>
                    <span className={e.action === "port_probe" ? "text-amber" : "text-muted"}>
                      {ACTION_LABEL[e.action]}
                    </span>
                  </Td>
                  <Td className="hidden text-right tabular-nums text-text sm:table-cell">
                    {e.bytes > 0 ? nf.format(e.bytes) : <span className="text-muted/40">—</span>}
                  </Td>
                  <Td>
                    <StatusPill status={e.status} />
                  </Td>
                  <Td>
                    <div className="flex items-center justify-center gap-1.5">
                      <DetPill on={e.flaggedByRules} label="Règles" color="var(--signal)" />
                      <DetPill on={e.flaggedByMl} label="IA" color="var(--amber)" />
                    </div>
                  </Td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center font-mono text-xs text-muted">
                  Aucun événement ne correspond aux filtres.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ─────────────────────────────────────── */}
      {filtered.length > 0 && (
        <div className="no-print flex items-center justify-between border-t border-[color:var(--grid)] px-5 py-3.5">
          <span className="font-mono text-[11px] text-muted">
            {safePage * PAGE_SIZE + 1}–{Math.min((safePage + 1) * PAGE_SIZE, filtered.length)} sur{" "}
            {nf.format(filtered.length)}
          </span>
          <div className="flex items-center gap-1.5">
            <PageBtn onClick={() => setPage(safePage - 1)} disabled={safePage === 0}>
              ← Préc.
            </PageBtn>
            <span className="px-2 font-mono text-[11px] text-muted">
              {safePage + 1} / {pageCount}
            </span>
            <PageBtn onClick={() => setPage(safePage + 1)} disabled={safePage >= pageCount - 1}>
              Suiv. →
            </PageBtn>
          </div>
        </div>
      )}
    </Panel>
  );
}

/* ── Sub-components ──────────────────────────────────────── */

function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <th className={`sticky top-0 z-10 whitespace-nowrap border-b border-[color:var(--grid)] bg-[color:var(--panel)] px-4 py-3 font-medium tracking-[0.08em] ${className}`}>
      {children}
    </th>
  );
}

function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`whitespace-nowrap px-4 py-2.5 ${className}`}>{children}</td>;
}

function StatusPill({ status }: { status: "success" | "failed" }) {
  const ok = status === "success";
  const color = ok ? "var(--signal)" : "var(--alert)";
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px]" style={{ color: ok ? "var(--muted)" : "var(--alert)" }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
      {ok ? "succès" : "échec"}
    </span>
  );
}

function DetPill({ on, label, color }: { on: boolean; label: string; color: string }) {
  return (
    <span
      title={on ? `Signalé par : ${label}` : `Non signalé par : ${label}`}
      className="inline-flex min-w-[46px] justify-center rounded-full px-2 py-0.5 text-[10px] font-medium"
      style={
        on
          ? {
              color,
              background: `color-mix(in srgb, ${color} 14%, transparent)`,
              boxShadow: `0 0 0 1px color-mix(in srgb, ${color} 45%, transparent), 0 0 10px -2px color-mix(in srgb, ${color} 55%, transparent)`,
            }
          : { color: "var(--muted)", boxShadow: "0 0 0 1px color-mix(in srgb, var(--muted) 22%, transparent)", opacity: 0.55 }
      }
    >
      {label}
    </span>
  );
}

function Toggle({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        "flex items-center gap-2 rounded-lg px-3 py-2 font-mono text-xs transition-colors",
        active ? "field text-alert" : "field text-muted hover:text-text",
      ].join(" ")}
    >
      <span
        className={[
          "relative h-3.5 w-6 rounded-full transition-colors",
          active ? "bg-alert shadow-[0_0_10px_var(--alert)]" : "bg-[color:var(--border-strong)]",
        ].join(" ")}
      >
        <span
          className={[
            "absolute top-0.5 h-2.5 w-2.5 rounded-full bg-white transition-all",
            active ? "left-[13px]" : "left-0.5",
          ].join(" ")}
        />
      </span>
      {label}
    </button>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field appearance-none rounded-lg py-2 pl-3 pr-8 font-mono text-xs"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-panel">
            {o.label}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2"
        width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" aria-hidden
      >
        <path d="m6 9 6 6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function PageBtn({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="btn-glass rounded-lg px-3 py-1.5 font-mono text-[11px] text-muted hover:text-text disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-muted"
    >
      {children}
    </button>
  );
}

function BadgeLegend() {
  return (
    <div className="hidden items-center gap-3 sm:flex">
      <span className="font-mono text-[10px] text-muted/70">Signalé par :</span>
      <DetPill on label="Règles" color="var(--signal)" />
      <DetPill on label="IA" color="var(--amber)" />
    </div>
  );
}
