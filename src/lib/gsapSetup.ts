import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

let registered = false;
let lenisInstance: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;

export function getGsap() {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    registered = true;
  }
  return { gsap, ScrollTrigger };
}

/**
 * Initialize silky-smooth inertial scrolling via Lenis, synchronized frame-for-frame
 * with GSAP ScrollTrigger so pinned sections and scroll-scrubbed timelines feel fluid.
 */
export function initSmoothScroll(): () => void {
  if (typeof window === "undefined") return () => {};
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { gsap, ScrollTrigger } = getGsap();

  if (prefersReduced) {
    return () => {};
  }

  if (lenisInstance) {
    return () => {};
  }

  const lenis = new Lenis({
    duration: 1.08,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: "vertical",
    gestureOrientation: "vertical",
    smoothWheel: true,
    wheelMultiplier: 0.92,
    touchMultiplier: 1.4,
  });

  lenisInstance = lenis;

  lenis.on("scroll", ScrollTrigger.update);

  tickerCallback = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(500, 33);

  return () => {
    if (tickerCallback) {
      gsap.ticker.remove(tickerCallback);
      tickerCallback = null;
    }
    lenis.destroy();
    lenisInstance = null;
  };
}

/**
 * Smoothly scroll to a numeric Y coordinate or CSS selector using Lenis when active.
 */
export function smoothScrollTo(target: number | string | HTMLElement, offset = 0): void {
  if (typeof window === "undefined") return;
  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      offset,
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    return;
  }

  if (typeof target === "number") {
    window.scrollTo({ top: target + offset, behavior: "smooth" });
  } else if (typeof target === "string") {
    const el = document.querySelector(target);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: "smooth" });
  }
}

export function pauseSmoothScroll(paused: boolean): void {
  if (!lenisInstance) return;
  if (paused) lenisInstance.stop();
  else lenisInstance.start();
}

/**
 * Immediately zeroes Lenis scroll velocity & position during seamless route transitions
 * so stale inertia from the previous page never leaks onto the incoming route.
 */
export function resetSmoothScrollImmediate(): void {
  if (typeof window === "undefined") return;
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { immediate: true, force: true });
    lenisInstance.resize();
  }
  window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
}

export function resizeSmoothScroll(): void {
  if (lenisInstance) {
    lenisInstance.resize();
  }
}

export const CINEMA_EASE = "power3.out";
export const CINEMA_BEZIER = "cubic-bezier(0.22, 1, 0.36, 1)";
export const SCRUB_WEIGHT = 1.05;
