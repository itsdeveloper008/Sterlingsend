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

/** Matches `zoom` on `[data-zoomed] .invoice-sheet-scroller-inner`. */
const ZOOMED_SCALE = 1.1429;

/** Tap to zoom is for phones only; computers keep a fixed-size sheet. */
const PHONE_QUERY = "(max-width: 639px)";

/** Bring a field into view; wide right-aligned fields show their right end. */
function revealField(scroller: HTMLElement, field: HTMLElement) {
  field.scrollIntoView({ block: "center", inline: "nearest" });
  const box = scroller.getBoundingClientRect();
  const rect = field.getBoundingClientRect();
  const left = rect.left - box.left + scroller.scrollLeft;
  const fits = rect.width <= box.width - 16;
  const rightAligned =
    getComputedStyle(field).textAlign === "right" ||
    getComputedStyle(field).textAlign === "end";
  const target = fits
    ? left - (box.width - rect.width) / 2
    : rightAligned
      ? left + rect.width - box.width + 8
      : left - 8;
  scroller.scrollTo({ left: Math.max(0, target) });
}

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
  const [viewWidth, setViewWidth] = useState(0);
  const [zoomedIn, setZoomedIn] = useState(false);
  const [phone, setPhone] = useState(false);

  useLayoutEffect(() => {
    const query = window.matchMedia(PHONE_QUERY);
    const update = () => {
      setPhone(query.matches);
      if (!query.matches) setZoomedIn(false);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const width = el.clientWidth;
      if (!width) return;
      const next = Math.min(1, width / SHEET_WIDTH);
      setZoom(next);
      setViewWidth(width);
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
    if (!shrunk || !phone) return;
    const target = event.target as HTMLElement;
    if (!target.matches(EDITABLE)) return;
    setZoomedIn(true);
    // After the sheet grows, bring the tapped field back into view.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (ref.current) revealField(ref.current, target);
      }),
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
      {shrunk && phone ? (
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
                // 16px margin so the field's border stays on screen.
                "--zoomed-field-max": `${Math.floor((viewWidth - 16) / ZOOMED_SCALE)}px`,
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
