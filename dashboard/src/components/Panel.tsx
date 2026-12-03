import { ReactNode } from "react";

interface PanelProps {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/** A cockpit panel: bordered card with an optional labeled header. */
export function Panel({
  title,
  subtitle,
  right,
  children,
  className = "",
  style,
}: PanelProps) {
  return (
    <section
      className={`rise card-shadow rounded-[20px] border border-border bg-panel ${className}`}
      style={style}
    >
      {(title || right) && (
        <header className="flex items-start justify-between gap-4 border-b border-[color:var(--grid)] px-5 py-4">
          <div>
            {title && (
              <h2 className="text-[15px] font-semibold tracking-tight text-text">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
            )}
          </div>
          {right}
        </header>
      )}
      {children}
    </section>
  );
}
