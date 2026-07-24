"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { DashboardStats } from "@/lib/stats";

const MONTHS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

function fmt(iso: string): string {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
}

const nf = new Intl.NumberFormat("fr-FR");

/** Letterhead shown only on paper / in the PDF export. */
export function PrintHeader({ stats }: { stats: DashboardStats }) {
  // Rendered after mount so the generation date can't cause a hydration mismatch.
  const [generated, setGenerated] = useState("");
  useEffect(() => {
    const d = new Date();
    setGenerated(
      `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} à ${String(d.getHours()).padStart(2, "0")}h${String(d.getMinutes()).padStart(2, "0")}`
    );
  }, []);

  const { start, end, days } = stats.dateRange;
  const mlRecall = Math.round(stats.mlScore.recall * 100);
  const mlPrec = Math.round(stats.mlScore.precision * 100);

  return (
    <div className="hidden print:block">
      <div className="flex items-start gap-4 border-b-2 border-[color:var(--text)] pb-4">
        <Image
          src="/aref-emblem.png"
          alt="Royaume du Maroc — AREF Souss-Massa"
          width={64}
          height={52}
          className="h-[52px] w-auto object-contain"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted">
            Royaume du Maroc · Ministère de l’Éducation nationale
          </p>
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted">
            Académie Régionale d’Éducation et de Formation — Souss-Massa
          </p>
          <h1 className="mt-1.5 text-[19px] font-bold leading-tight text-text">
            Rapport de supervision de la sécurité réseau
          </h1>
          <p className="mt-0.5 text-[12px] text-muted">
            Période analysée : {fmt(start)} — {fmt(end)} ({days} jours · 4 sites)
          </p>
        </div>
        <div className="text-right text-[10px] leading-relaxed text-muted">
          <p>Document généré</p>
          <p className="font-mono text-text">{generated || "—"}</p>
        </div>
      </div>

      {/* Executive summary */}
      <div className="mt-4 grid grid-cols-4 gap-3 border-b border-border pb-4">
        <Fig label="Événements analysés" value={nf.format(stats.totalEvents)} />
        <Fig label="Signalés · règles" value={nf.format(stats.flaggedByRules)} />
        <Fig label="Signalés · IA" value={nf.format(stats.flaggedByMl)} />
        <Fig label="Types d’attaque" value={`${stats.attackTypesDetected} / 4`} />
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        Ce rapport compare deux méthodes de détection sur un jeu de données de{" "}
        <strong className="text-text">{nf.format(stats.totalEvents)} événements</strong> contenant{" "}
        <strong className="text-text">24 intrusions injectées</strong> ({stats.totalAttacks} événements
        d’attaque). Les <strong className="text-text">règles</strong> atteignent 100 % de précision et
        de rappel, car elles ont été écrites en connaissant les attaques simulées.{" "}
        <strong className="text-text">L’IA non supervisée</strong> (Isolation Forest) obtient{" "}
        {mlPrec} % de précision et {mlRecall} % de rappel, sans qu’aucune attaque ne lui ait été
        décrite. Les données sont simulées et ne proviennent pas du réseau réel de l’AREF.
      </p>
    </div>
  );
}

function Fig({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[9.5px] uppercase tracking-[0.1em] text-muted">{label}</p>
      <p className="mt-0.5 text-[20px] font-semibold leading-none text-text tabular-nums">{value}</p>
    </div>
  );
}
