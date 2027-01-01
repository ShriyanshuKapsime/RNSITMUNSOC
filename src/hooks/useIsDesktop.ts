import { useEffect, useState } from "react";

const DESKTOP_QUERY = "(min-width: 1024px)";

/**
 * Reactive breakpoint hook (`>= 1024px`) so heavy dual-layout components
 * (`LadyJusticeEventsTimeline`, `CoreSecretariatThread`, `UrbanworksBookReader`)
 * mount ONLY the active viewport subtree instead of running desktop + mobile
 * canvases, ScrollTriggers, and duplicate DOM images simultaneously.
 */
export function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia(DESKTOP_QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return isDesktop;
}
