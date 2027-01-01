/**
 * Zero-Reflow Cached Document Geometry Helpers
 * --------------------------------------------
 * Computes element bounding boxes in document coordinates ONLY on mount,
 * ResizeObserver, and GSAP ScrollTrigger `refresh`. During active scrolling,
 * callers convert cached document coords to viewport coords via simple arithmetic
 * (`docTop - scrollY`) — completely eliminating scroll-frame `getBoundingClientRect()`
 * storms and Write -> Read -> Write layout thrashing.
 */

export interface CachedDocRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export function measureDocumentRect(el: HTMLElement): CachedDocRect {
  const r = el.getBoundingClientRect();
  const sx = window.scrollX || 0;
  const sy = window.scrollY || 0;
  return {
    left: r.left + sx,
    top: r.top + sy,
    right: r.right + sx,
    bottom: r.bottom + sy,
    width: r.width,
    height: r.height,
  };
}

/**
 * Converts a cached document-space rect into a live viewport-space DOMRect-like box
 * using pure subtraction — zero DOM access, zero forced reflow.
 */
export function toViewportRect(doc: CachedDocRect, scrollY: number): CachedDocRect {
  return {
    left: doc.left,
    top: doc.top - scrollY,
    right: doc.right,
    bottom: doc.bottom - scrollY,
    width: doc.width,
    height: doc.height,
  };
}

export interface CachedThemeBand {
  theme: string;
  top: number;
  bottom: number;
}

export function measureThemeBands(): CachedThemeBand[] {
  if (typeof document === "undefined") return [];
  const sy = window.scrollY || 0;
  const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-nav-theme]"));
  return nodes
    .map((el) => {
      // If GSAP wrapped a pinned section inside `.pin-spacer`, span the entire pinned scroll range!
      const anchor = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
      const r = anchor.getBoundingClientRect();
      return {
        theme: el.dataset.navTheme || "alabaster",
        top: r.top + sy,
        bottom: r.bottom + sy,
      };
    })
    .filter((b) => b.bottom > b.top);
}
