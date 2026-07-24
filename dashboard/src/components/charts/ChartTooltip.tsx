import { ReactNode } from "react";

const nf = new Intl.NumberFormat("fr-FR");

export interface TooltipRow {
  color: string;
  label: string;
  value: string;
}

/** Shared cockpit-styled tooltip shell. */
export function TooltipShell({
  title,
  rows,
  footer,
}: {
  title: string;
  rows: TooltipRow[];
  footer?: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-panel/95 px-3 py-2.5 shadow-xl backdrop-blur">
      <p className="mb-1.5 font-mono text-[11px] font-medium text-text">{title}</p>
      <div className="space-y-1">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-2 font-mono text-[11px]">
            <span
              className="h-2 w-2 shrink-0 rounded-[2px]"
              style={{ background: r.color }}
            />
            <span className="text-muted">{r.label}</span>
            <span className="ml-auto pl-4 font-medium text-text tabular-nums">
              {r.value}
            </span>
          </div>
        ))}
      </div>
      {footer && (
        <div className="mt-1.5 border-t border-border pt-1.5 font-mono text-[10px] text-muted">
          {footer}
        </div>
      )}
    </div>
  );
}

export function fr(n: number): string {
  return nf.format(n);
}
