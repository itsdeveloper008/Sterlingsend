"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** Width the sheet is designed at (matches `.builder-card` max-width). */
const SHEET_WIDTH = 780;

/**
 * Contains the invoice sheet so the page body never scrolls sideways.
 * When there is less room than the sheet's design width, the whole sheet
 * is scaled down so it keeps its invoice layout at any width.
 */
export function InvoiceSheetScroller({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const width = el.clientWidth;
      if (!width) return;
      setZoom(Math.min(1, width / SHEET_WIDTH));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scaled = zoom < 1;

  return (
    <div
      ref={ref}
      className={cn("invoice-sheet-scroller", className)}
      tabIndex={0}
      aria-label="Invoice sheet"
      data-scaled={scaled ? "" : undefined}
      style={
        scaled
          ? ({
              "--sheet-width": `${SHEET_WIDTH}px`,
              "--sheet-zoom": zoom,
            } as CSSProperties)
          : undefined
      }
    >
      <div className="invoice-sheet-scroller-inner">{children}</div>
    </div>
  );
}
