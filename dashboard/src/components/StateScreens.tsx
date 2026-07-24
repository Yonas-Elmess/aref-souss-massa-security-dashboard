export function LoadingScreen() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="flex flex-col items-center gap-4">
        <span className="relative flex h-3.5 w-3.5">
          <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-steel/60" />
          <span className="pulse-dot relative inline-flex h-3.5 w-3.5 rounded-full bg-steel" />
        </span>
        <p className="font-mono text-sm text-muted">Chargement du journal d’événements…</p>
      </div>
    </div>
  );
}

export function ErrorScreen({ message }: { message: string }) {
  return (
    <div className="grid min-h-[60vh] place-items-center px-6">
      <div className="max-w-md rounded-xl border border-alert/40 bg-panel p-6 text-center">
        <div className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-full border border-alert/50">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E5484D" aria-hidden>
            <path d="M12 8v5M12 16.5v.5" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="12" cy="12" r="9" strokeWidth="1.5" />
          </svg>
        </div>
        <h2 className="text-sm font-semibold text-text">
          Impossible de charger le journal d’événements
        </h2>
        <p className="mt-2 font-mono text-xs text-muted">{message}</p>
        <p className="mt-3 font-mono text-[11px] text-muted/70">
          Fichier attendu : <span className="text-muted">/network_events_full_analysis.csv</span>
        </p>
      </div>
    </div>
  );
}
