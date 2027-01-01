import { useEffect, useState } from "react";
import { getGsap, smoothScrollTo } from "../lib/gsapSetup";
import {
  measureDocumentRect,
  measureThemeBands,
  type CachedThemeBand,
} from "../utils/scrollAnchors";

const LANDING_SECTIONS = [
  { id: "top", targetId: "top", label: "Home" },
  { id: "about", targetId: "about", label: "About" },
  { id: "chronicle", targetId: "chronicle-body", label: "Chronicle" },
  { id: "events", targetId: "events-body", label: "Events" },
  { id: "gallery", targetId: "gallery-body", label: "Gallery" },
  { id: "achievements", targetId: "achievements", label: "Achievements" },
  { id: "contact", targetId: "contact", label: "Contact" },
] as const;

function resolveScrollAnchor(targetId: string): HTMLElement | null {
  const el = document.getElementById(targetId);
  if (!el) return null;
  // If GSAP wrapped a pinned section inside .pin-spacer, anchor to the unshifted spacer top
  if (el.parentElement?.classList.contains("pin-spacer")) {
    return el.parentElement;
  }
  return el;
}

/**
 * Ultra-minimal Right-Edge Vertical Architectural Index Line:
 * - Zero content obstruction: rests quietly as razor-thin tick lines on the far right edge
 * - Hovering reveals crisp section labels so students can jump straight to any landing section
 * - rAF-coalesced scroll sensing with cached DOM sections for zero layout thrashing
 */
export function LandingSectionNav() {
  const [activeId, setActiveId] = useState<string>("top");
  const [onDarkBg, setOnDarkBg] = useState<boolean>(false);

  useEffect(() => {
    const { ScrollTrigger } = getGsap();
    let bands: CachedThemeBand[] = [];
    let anchors: { id: string; top: number }[] = [];
    let cachedVh = window.innerHeight || 800;
    let rafPending = false;

    const refreshGeometry = () => {
      cachedVh = window.innerHeight || 800;
      bands = measureThemeBands();
      const nextAnchors: { id: string; top: number }[] = [];
      for (const sec of LANDING_SECTIONS) {
        const el = resolveScrollAnchor(sec.targetId);
        if (!el) continue;
        nextAnchors.push({ id: sec.id, top: measureDocumentRect(el).top });
      }
      anchors = nextAnchors;
    };

    const runCheck = () => {
      rafPending = false;
      if (anchors.length === 0) refreshGeometry();
      const docProbe = window.scrollY + cachedVh * 0.45;
      let matched = "top";
      for (let i = 0; i < anchors.length; i++) {
        if (anchors[i].top <= docProbe) {
          matched = anchors[i].id;
        }
      }
      setActiveId((prev) => (prev === matched ? prev : matched));

      for (let i = bands.length - 1; i >= 0; i--) {
        const b = bands[i];
        if (b.top <= docProbe && b.bottom >= docProbe) {
          const dark = b.theme === "mauve" || b.theme === "bordeaux";
          setOnDarkBg((prev) => (prev === dark ? prev : dark));
          return;
        }
      }
      setOnDarkBg((prev) => (prev ? false : prev));
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(runCheck);
      }
    };

    const onLayoutChange = () => {
      refreshGeometry();
      onScroll();
    };

    refreshGeometry();
    runCheck();
    const t = window.setTimeout(onLayoutChange, 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onLayoutChange, { passive: true });
    ScrollTrigger.addEventListener("refresh", onLayoutChange);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onLayoutChange);
      ScrollTrigger.removeEventListener("refresh", onLayoutChange);
    };
  }, []);

  const handleJump = (targetId: string) => {
    const anchor = resolveScrollAnchor(targetId);
    if (!anchor) return;
    smoothScrollTo(anchor, 0);
  };

  return (
    <nav
      aria-label="Jump to landing page section"
      className="group fixed right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-50 hidden md:flex flex-col items-end gap-3.5 py-3 pl-4 pr-1"
      style={{ transform: "translateZ(0)" }}
    >
      {/* Subtle vertical guide hairline */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-[5px] top-4 bottom-4 w-px transition-colors duration-300 ${
          onDarkBg ? "bg-[#f1ede4]/22" : "bg-[#4e0b0c]/18"
        }`}
      />

      {LANDING_SECTIONS.map((sec) => {
        const isActive = activeId === sec.id;
        return (
          <button
            key={sec.id}
            type="button"
            onClick={() => handleJump(sec.targetId)}
            aria-label={`Jump to ${sec.label}`}
            aria-current={isActive ? "true" : undefined}
            className="relative flex items-center gap-3 cursor-pointer py-0.5 focus:outline-none"
          >
            {/* Hover-revealed clean label */}
            <span
              className={`px-2.5 py-0.5 rounded-full font-arch font-bold text-[11px] uppercase tracking-[0.14em] whitespace-nowrap transition-all duration-300 opacity-0 translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0 shadow-sm ${
                isActive
                  ? "bg-[#4e0b0c] text-[#f1ede4]"
                  : "bg-[#f8f6f2]/94 text-[#4e0b0c] border border-[#4e0b0c]/14"
              }`}
            >
              {sec.label}
            </span>

            {/* Minimal horizontal tick line */}
            <span
              className={`block rounded-full transition-all duration-350 ${
                isActive
                  ? onDarkBg
                    ? "w-6 h-[2.5px] bg-[#f1ede4]"
                    : "w-6 h-[2.5px] bg-[#4e0b0c]"
                  : onDarkBg
                    ? "w-2.5 h-[1.5px] bg-[#f1ede4]/45 group-hover:w-3.5 group-hover:bg-[#f1ede4]/80"
                    : "w-2.5 h-[1.5px] bg-[#4e0b0c]/35 group-hover:w-3.5 group-hover:bg-[#4e0b0c]/75"
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
