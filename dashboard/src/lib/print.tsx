"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

interface PrintCtx {
  /** True while the document is being prepared for / sent to the printer. */
  printing: boolean;
  printReport: () => void;
}

const Ctx = createContext<PrintCtx>({ printing: false, printReport: () => {} });

export function PrintProvider({ children }: { children: React.ReactNode }) {
  const [printing, setPrinting] = useState(false);

  const printReport = useCallback(() => {
    // Expand the event log to every filtered row first, then let React paint
    // twice before opening the dialog — otherwise the browser snapshots the
    // still-paginated table.
    setPrinting(true);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        window.print();
        setPrinting(false);
      })
    );
  }, []);

  // Ctrl/Cmd+P bypasses the button: expand for it too, best effort.
  useEffect(() => {
    const before = () => setPrinting(true);
    const after = () => setPrinting(false);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);

  return <Ctx.Provider value={{ printing, printReport }}>{children}</Ctx.Provider>;
}

export const usePrint = () => useContext(Ctx);
