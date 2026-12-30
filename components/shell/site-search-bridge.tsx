"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const SiteSearch = dynamic(
  () =>
    import("@/components/shell/site-search").then((m) => ({
      default: m.SiteSearch,
    })),
  { ssr: false },
);

/**
 * Opens site search when the header's Search button fires "ss-open-search".
 * For pages that use SiteHeader outside MarketingShell (dashboard, editor).
 */
export function SiteSearchBridge() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const handler = () => {
      setReady(true);
      setOpen(true);
    };
    window.addEventListener("ss-open-search", handler);
    return () => window.removeEventListener("ss-open-search", handler);
  }, []);

  return ready ? <SiteSearch open={open} onOpenChange={setOpen} /> : null;
}
