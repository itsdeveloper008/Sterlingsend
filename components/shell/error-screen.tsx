"use client";

import { useEffect, useState } from "react";

/** Chunk or fetch failures: usually a dropped connection, fixed by reloading. */
function isNetworkError(error: unknown) {
  if (typeof navigator !== "undefined" && !navigator.onLine) return true;
  if (!(error instanceof Error)) return false;
  return /chunk|loading css|failed to fetch|network|load failed/i.test(
    `${error.name} ${error.message}`,
  );
}

/**
 * Friendly replacement for "Application error: a client-side exception".
 * Kept free of other app components so it still renders when their code
 * could not be downloaded.
 */
export function ErrorScreen({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset?: () => void;
}) {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    console.error("[app-error]", error);
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, [error]);

  const network = !online || isNetworkError(error);

  function retry() {
    // A failed download needs a fresh page load; other errors can re-render.
    if (network || !reset) window.location.reload();
    else reset();
  }

  return (
    <main
      id="main"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 16px",
        background: "#fafbfc",
        color: "#0f172a",
        fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
      }}
    >
      <div style={{ maxWidth: 440, textAlign: "center" }}>
        <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#0b7480" }}>
          SterlingSend
        </p>
        <h1 style={{ margin: "8px 0 0", fontSize: 28, fontWeight: 700, lineHeight: 1.2 }}>
          {network
            ? online
              ? "The page did not load"
              : "You’re offline"
            : "Something went wrong"}
        </h1>
        <p style={{ margin: "12px 0 0", fontSize: 16, lineHeight: 1.6, color: "#475569" }}>
          {network
            ? online
              ? "Your connection dropped while the page was loading. It’s back now, so try again."
              : "Check your internet connection, then try again. Anything you typed on an invoice is kept on this device."
            : "This page hit a problem. Try again, and if it keeps happening, email info@sterlingsend.com."}
        </p>
        <div style={{ marginTop: 28, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={retry}
            style={{
              minHeight: 44,
              padding: "0 22px",
              border: 0,
              borderRadius: 12,
              background: "#0b7480",
              color: "#fff",
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Retry
          </button>
          {/* A full page load on purpose: client navigation is what failed. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            style={{
              minHeight: 44,
              padding: "0 22px",
              display: "inline-flex",
              alignItems: "center",
              border: "1px solid #cbd5e1",
              borderRadius: 12,
              color: "#0f172a",
              fontSize: 15,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Home
          </a>
        </div>
      </div>
    </main>
  );
}
