import { useEffect, useRef, useState, type RefObject } from "react";
import { clampProgress, computeScrollChapterTarget } from "../utils/deckLogic";

/**
 * Observe when an element enters the viewport and toggle visibility once.
 */
export function useRevealOnView<T extends HTMLElement>(
  threshold = 0.16
): [RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(node);
        }
      },
      { threshold, rootMargin: "0px 0px -36px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, visible];
}

/**
 * Continuous scroll progress [0..1] for pinned sticky tracks and parallax elements.
 * Uses rAF polling only while settling toward target for silky 60fps compositor scrubbing.
 */
export function useElementScrollProgress(
  ref: RefObject<HTMLElement | null>,
  mode: "enter" | "span" | "pass" = "span"
): { progress: number; velocity: number } {
  const [state, setState] = useState({ progress: 0, velocity: 0 });

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let smoothed = 0;
    let prev = 0;
    let rafId = 0;
    let running = false;

    const computeRaw = () => {
      const el = ref.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;

      if (mode === "enter") {
        return clampProgress((vh - rect.top) / vh);
      }
      if (mode === "span") {
        const scrollable = Math.max(1, el.offsetHeight - vh);
        return clampProgress(-rect.top / scrollable);
      }
      const total = Math.max(1, el.offsetHeight + vh);
      return clampProgress((vh - rect.top) / total);
    };

    const tick = () => {
      const target = computeRaw();
      prev = smoothed;

      if (prefersReduced) {
        smoothed = target;
      } else {
        smoothed += (target - smoothed) * 0.16;
        if (Math.abs(target - smoothed) < 0.0005) {
          smoothed = target;
        }
      }

      const velocity = prefersReduced
        ? 0
        : Math.max(-1.5, Math.min(1.5, (smoothed - prev) * 32));

      setState({ progress: smoothed, velocity });

      if (Math.abs(target - smoothed) > 0.0006 || Math.abs(velocity) > 0.005) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const schedule = () => {
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Initial sync without animation jump
    smoothed = computeRaw();
    prev = smoothed;
    setState({ progress: smoothed, velocity: 0 });

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, mode]);

  return state;
}

/**
 * Smoothly scroll the window to a specific chapter index inside a sticky scroll track.
 */
export function scrollToTrackChapter(
  trackEl: HTMLElement | null,
  chapterIndex: number,
  total: number
) {
  if (!trackEl) return;
  const top = trackEl.getBoundingClientRect().top + window.scrollY;
  const scrollable = Math.max(0, trackEl.offsetHeight - window.innerHeight);
  const targetY = computeScrollChapterTarget(top, scrollable, chapterIndex, total);
  window.scrollTo({ top: targetY, behavior: "smooth" });
}
