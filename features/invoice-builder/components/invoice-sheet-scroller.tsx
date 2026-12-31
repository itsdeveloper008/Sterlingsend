"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
} from "react";
import { ZoomOut } from "lucide-react";
import { cn } from "@/lib/utils";

/** Width the sheet is designed at (matches `.builder-card` max-width). */
const SHEET_WIDTH = 780;

const EDITABLE = "input, textarea, select";

/**
 * Contains the invoice sheet so the page body never scrolls sideways.
 * When there is less room than the sheet's design width, the whole sheet
 * is scaled down so it keeps its invoice layout at any width. Tapping a
 * field shows the sheet at full size (scrolling sideways in this box) so
 * it can be read and typed in; Done scales it back down.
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
  const [zoomedIn, setZoomedIn] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const width = el.clientWidth;
      if (!width) return;
      const next = Math.min(1, width / SHEET_WIDTH);
      setZoom(next);
      if (next >= 1) setZoomedIn(false);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scaled = zoom < 1;
  const shrunk = scaled && !zoomedIn;

  function onFocusCapture(event: FocusEvent<HTMLDivElement>) {
    if (!shrunk) return;
    const target = event.target as HTMLElement;
    if (!target.matches(EDITABLE)) return;
    setZoomedIn(true);
    // After the sheet grows, bring the tapped field back into view.
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        target.scrollIntoView({ block: "center", inline: "center" }),
      ),
    );
  }

  function zoomOut() {
    (document.activeElement as HTMLElement | null)?.blur();
    setZoomedIn(false);
    requestAnimationFrame(() => {
      ref.current?.scrollTo({ left: 0 });
    });
  }

  return (
    <>
      {shrunk ? (
        <p className="invoice-sheet-hint no-print">Tap a field to zoom in</p>
      ) : null}
      <div
        ref={ref}
        className={cn("invoice-sheet-scroller", className)}
        tabIndex={0}
        aria-label="Invoice sheet"
        data-scaled={shrunk ? "" : undefined}
        data-zoomed={scaled && zoomedIn ? "" : undefined}
        onFocusCapture={onFocusCapture}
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
      {scaled && zoomedIn ? (
        <button
          type="button"
          className="invoice-sheet-done no-print"
          onClick={zoomOut}
        >
          <ZoomOut className="h-4 w-4" aria-hidden />
          Done
        </button>
      ) : null}
    </>
  );
}
