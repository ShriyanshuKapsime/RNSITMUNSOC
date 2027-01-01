import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, ArrowUp, ArrowUpRight, Calendar, MapPin, X } from "lucide-react";
import { EVENTS_LIST, type MunEventItem } from "../data/societyData";
import {
  SCRUB_WEIGHT,
  getGsap,
  pauseSmoothScroll,
  smoothScrollTo,
} from "../lib/gsapSetup";
import { computePinnedChapterScrollY } from "../utils/motionMath";
import { stepInertialScalar } from "../utils/springPhysics";
import { RealisticUnLaurelTransitionSvg } from "./DiplomaticArt";
import { SafeImage } from "./SafeImage";

function getWideSpreadStyle(idx: number, activeIndex: number) {
  const tilts = [0, -1.4, 1.2, -1.1];
  if (idx > activeIndex) {
    return {
      transform: "translate3d(0, 118%, 0) rotate(2deg) scale(0.96)",
      opacity: 0,
      zIndex: 20 + idx,
      pointerEvents: "none" as const,
    };
  }
  if (idx === activeIndex) {
    const tilt = idx === 0 ? 0 : tilts[idx % tilts.length] * 0.3;
    return {
      transform: `translate3d(0, 0, 0) rotate(${tilt}deg) scale(1)`,
      opacity: 1,
      zIndex: 20 + idx,
      pointerEvents: "auto" as const,
    };
  }
  const depth = activeIndex - idx;
  const tilt = tilts[idx % tilts.length] || -1.2;
  const scale = Math.max(0.91, 1 - depth * 0.024);
  return {
    transform: `translate3d(0, ${-depth * 6}px, 0) rotate(${tilt}deg) scale(${scale})`,
    opacity: depth > 3 ? 0 : 0.92,
    zIndex: 20 + idx,
    pointerEvents: "none" as const,
  };
}

interface EventsDeckSectionProps {
  onOpenEventsPage?: () => void;
}

/**
 * Decluttered, Zero-Jump Wide Events Showcase (#events, Velvet Mauve #6A494A):
 * - Cinematic Optical Rack-Focus & Optically Feathered Atmospheric Velvet Mist transition
 *   rising smoothly over the softly bokeh-receding Chronicle (zero cartoon shapes, zero harsh boxes!).
 * - Fixed 3-track grid (`54px / 1fr / 54px`) and fixed card footer slots guarantee ZERO
 *   button/control movement regardless of event copy length.
 */
export function EventsDeckSection({ onOpenEventsPage }: EventsDeckSectionProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const eventsStageContentRef = useRef<HTMLDivElement>(null);
  const deckStackRef = useRef<HTMLDivElement>(null);
  const triggerBoundsRef = useRef<{ start: number; end: number } | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState<MunEventItem | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      // Realistic Cast-Brass & Plush Velvet UN Olive-Laurel Unfurl convening Flagship Events!
      if (veilRef.current) {
        const laurelTl = gsap.timeline({
          scrollTrigger: {
            trigger: veilRef.current,
            start: "top bottom",
            end: "bottom 40%",
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        });

        laurelTl
          .fromTo(
            veilRef.current.querySelector(".laurel-bough-left"),
            { rotation: 14, scale: 0.78, opacity: 0.3, svgOrigin: "900 86" },
            { rotation: 0, scale: 1, opacity: 1, ease: "power2.out", svgOrigin: "900 86" },
            0
          )
          .fromTo(
            veilRef.current.querySelector(".laurel-bough-right"),
            { rotation: -14, scale: 0.78, opacity: 0.3, svgOrigin: "900 86" },
            { rotation: 0, scale: 1, opacity: 1, ease: "power2.out", svgOrigin: "900 86" },
            0
          )
          .fromTo(
            veilRef.current.querySelector(".laurel-center-crest"),
            { y: 12, opacity: 0.35 },
            { y: 0, opacity: 1, ease: "power2.out" },
            0
          )
          .fromTo(
            veilRef.current.querySelector(".laurel-meridian-arc"),
            { opacity: 0, scaleX: 0.6, svgOrigin: "900 110" },
            { opacity: 0.62, scaleX: 1, ease: "sine.out", svgOrigin: "900 110" },
            0.05
          );
      }

      // Gentle welcoming content elevation inside Flagship Events
      if (eventsStageContentRef.current && sectionRef.current) {
        gsap.fromTo(
          eventsStageContentRef.current,
          { y: 26, opacity: 0.35 },
          {
            y: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 88%",
              end: "top 22%",
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // Pin Events stage through all 4 cards ONLY on Desktop/Laptop (>= 1024px).
      // On Mobile & Tablet (< 1024px), users switch events effortlessly via tap controls with zero thumb-drag!
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        // Cache layout budgets outside onUpdate so active scroll performs ZERO forced reflows
        let cachedDeckDist = Math.max(1, Math.round(window.innerHeight * 2.1));
        let cachedCoverDist = Math.max(1, Math.round(window.innerHeight + 96));

        const recomputeBudgets = () => {
          const vh = sectionRef.current?.offsetHeight || window.innerHeight;
          const waveEl = document.getElementById("gallery-wave-spacer");
          const waveH = waveEl
            ? waveEl.offsetHeight
            : Math.min(120, Math.max(76, window.innerWidth * 0.075));
          cachedDeckDist = Math.max(1, Math.round(vh * 2.1));
          cachedCoverDist = Math.max(1, Math.round(vh + waveH));
          return cachedDeckDist + cachedCoverDist;
        };
        recomputeBudgets();

        let lastStageCover = -1;

        const st = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top top",
          end: () => `+=${recomputeBudgets()}`,
          pin: true,
          scrub: SCRUB_WEIGHT,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const offset = self.scroll() - self.start;

            const deckProgress = Math.max(0, Math.min(1, offset / cachedDeckDist));
            const idx = Math.min(
              EVENTS_LIST.length - 1,
              Math.round(deckProgress * (EVENTS_LIST.length - 1))
            );
            setActiveIndex((prev) => (prev === idx ? prev : idx));

            // Gently soften Event 4 behind Gallery's retained Morning-Mist Horizon wave
            if (eventsStageContentRef.current) {
              if (offset >= cachedDeckDist) {
                const coverProgress = Math.max(
                  0,
                  Math.min(1, (offset - cachedDeckDist) / cachedCoverDist)
                );
                if (Math.abs(coverProgress - lastStageCover) > 0.002) {
                  lastStageCover = coverProgress;
                  gsap.set(eventsStageContentRef.current, {
                    scale: 1 - coverProgress * 0.035,
                    opacity: 1 - coverProgress * 0.5,
                  });
                }
              } else if (offset > 0 && lastStageCover !== 0) {
                lastStageCover = 0;
                gsap.set(eventsStageContentRef.current, {
                  scale: 1,
                  opacity: 1,
                });
              }
            }
          },
        });

        triggerBoundsRef.current = {
          start: st.start,
          end: st.start + cachedDeckDist,
        };
        const onRefresh = () => {
          triggerBoundsRef.current = {
            start: st.start,
            end: st.start + cachedDeckDist,
          };
        };
        ScrollTrigger.addEventListener("refresh", onRefresh);
        return () => {
          triggerBoundsRef.current = null;
          ScrollTrigger.removeEventListener("refresh", onRefresh);
        };
      });
    }, wrapRef);

    // Demand-driven inertial scroll-velocity pitch: sleeps at 0% CPU when Events is idle or off-screen!
    let rafId = 0;
    let isVisible = false;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let pitchY = 0;

    const tickDeckInertia = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      const target = Math.max(-7, Math.min(7, dy * 0.14));
      pitchY = stepInertialScalar(pitchY, target, dt, 10);

      if (deckStackRef.current) {
        deckStackRef.current.style.transform =
          Math.abs(pitchY) > 0.04 ? `translate3d(0, ${pitchY.toFixed(2)}px, 0)` : "";
      }

      if (isVisible && (Math.abs(pitchY) > 0.04 || Math.abs(dy) > 0.1)) {
        rafId = window.requestAnimationFrame(tickDeckInertia);
      } else {
        rafId = 0;
      }
    };

    const wakeInertia = () => {
      if (isVisible && rafId === 0) {
        lastT = performance.now();
        rafId = window.requestAnimationFrame(tickDeckInertia);
      }
    };

    const io =
      typeof IntersectionObserver !== "undefined" && wrapRef.current
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? false;
              if (!isVisible && rafId !== 0) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { rootMargin: "200px 0px" }
          )
        : null;
    if (io && wrapRef.current) io.observe(wrapRef.current);
    window.addEventListener("scroll", wakeInertia, { passive: true });

    return () => {
      io?.disconnect();
      window.removeEventListener("scroll", wakeInertia);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    pauseSmoothScroll(Boolean(selectedEvent));
    if (!selectedEvent) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedEvent(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedEvent]);

  const jumpToCard = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(EVENTS_LIST.length - 1, targetIdx));
    setActiveIndex(clamped);
    const bounds = triggerBoundsRef.current;
    if (bounds) {
      const y = computePinnedChapterScrollY(
        bounds.start,
        bounds.end,
        clamped,
        EVENTS_LIST.length
      );
      smoothScrollTo(y);
    }
  };

  const canPrev = activeIndex > 0;
  const canNext = activeIndex < EVENTS_LIST.length - 1;

  return (
    <>
      <div id="events" ref={wrapRef} className="relative z-30 overflow-x-clip">
        {/* Realistic Cast-Brass & Plush Velvet UN Olive-Laurel Convening Crest */}
        <div
          ref={veilRef}
          className="relative z-20 w-full h-[clamp(64px,12vw,96px)] lg:h-[clamp(96px,9vw,144px)] -mb-px pointer-events-none"
        >
          <RealisticUnLaurelTransitionSvg />
        </div>

        {/* Velvet Mauve Events Stage: Pinned 100svh on Desktop/Laptop; Natural Unclipped Flow on Mobile */}
        <section
          id="events-body"
          ref={sectionRef}
          data-nav-theme="mauve"
          className="relative z-20 bg-[#6a494a] text-[#f1ede4] lg:h-[100svh] overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              background:
                "radial-gradient(ellipse 70% 55% at 22% 16%, rgba(212,200,178,0.18), transparent 70%)",
            }}
          />
          <div
            ref={eventsStageContentRef}
            className="relative z-10 w-full lg:h-full flex flex-col justify-between pt-12 sm:pt-18 lg:pt-26 pb-12 sm:pb-14 lg:pb-10 px-4 sm:px-10 md:pr-14 will-change-transform"
          >
          {/* Clean, Uncluttered Top Bar */}
          <div className="max-w-[1260px] 2xl:max-w-[1380px] w-full mx-auto flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5">
              <span className="inline-block -rotate-1 bg-[#f1ede4] text-[#4e0b0c] font-serif italic font-semibold text-base sm:text-xl px-3.5 sm:px-4 py-0.5 rounded-[3px]">
                Flagship Events
              </span>
              <h2 className="font-display font-bold text-[clamp(1.4rem,5.5vw,2rem)] sm:text-[clamp(1.6rem,3vw,2.5rem)] leading-tight text-[#f1ede4]">
                Conferences,{" "}
                <span className="font-serif italic font-semibold text-[#d4c8b2]">quizzes</span>{" "}
                &amp; initiatives.
              </h2>
            </div>

            {onOpenEventsPage && (
              <button
                type="button"
                onClick={onOpenEventsPage}
                className="editorial-link gap-1.5 font-arch font-bold text-xs sm:text-sm uppercase tracking-[0.14em] text-[#f1ede4] hover:text-[#d4c8b2] cursor-pointer py-1"
              >
                <span>All Events</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Mobile & Tablet Compact Event Switcher Strip (Zero Scroll-Pin Drag!) */}
          <div className="flex lg:hidden items-center justify-between gap-2 max-w-[1260px] w-full mx-auto pt-4">
            <div className="flex items-center gap-1.5 bg-[#4e0b0c]/45 p-1 rounded-full border border-[#f1ede4]/15">
              {EVENTS_LIST.map((ev, idx) => {
                const isAct = idx === activeIndex;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => jumpToCard(idx)}
                    aria-label={`View event ${ev.title}`}
                    className={`px-3 py-1 rounded-full font-monument font-semibold text-xs transition-colors cursor-pointer ${
                      isAct
                        ? "bg-[#f1ede4] text-[#4e0b0c]"
                        : "text-[#f1ede4]/78 hover:text-[#f1ede4]"
                    }`}
                  >
                    {ev.shortNum}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => jumpToCard(activeIndex - 1)}
                disabled={!canPrev}
                aria-label="Previous event"
                className="w-9 h-9 rounded-full bg-[#4e0b0c] border border-[#d4c8b2]/30 text-[#f1ede4] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
              >
                <ArrowUp size={15} />
              </button>
              <button
                type="button"
                onClick={() => jumpToCard(activeIndex + 1)}
                disabled={!canNext}
                aria-label="Next event"
                className="w-9 h-9 rounded-full bg-[#4e0b0c] border border-[#d4c8b2]/30 text-[#f1ede4] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
              >
                <ArrowDown size={15} />
              </button>
            </div>
          </div>

          {/* Fixed-Track 3-Column Stage — Left Arrows & Right Counter NEVER Shift on Desktop! */}
          <div className="max-w-[1260px] 2xl:max-w-[1380px] w-full mx-auto lg:flex-1 lg:min-h-0 py-4 grid grid-cols-1 lg:grid-cols-[54px_minmax(0,1fr)_54px] items-center gap-4 sm:gap-6">
            {/* Fixed Left Arrow Controls (Desktop/Laptop) */}
            <div className="hidden lg:flex flex-col items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => jumpToCard(activeIndex - 1)}
                disabled={!canPrev}
                aria-label="Previous event"
                className={`w-12 h-12 rounded-full inline-flex items-center justify-center transition-all duration-350 border ${
                  canPrev
                    ? "bg-[#4e0b0c] border-[#d4c8b2]/35 text-[#f1ede4] hover:bg-[#f1ede4] hover:text-[#4e0b0c] cursor-pointer shadow-lg hover:scale-105"
                    : "bg-[#4e0b0c]/25 border-[#f1ede4]/12 text-[#f1ede4]/40 cursor-not-allowed"
                }`}
              >
                <ArrowUp size={18} strokeWidth={1.9} />
              </button>
              <button
                type="button"
                onClick={() => jumpToCard(activeIndex + 1)}
                disabled={!canNext}
                aria-label="Next event"
                className={`w-12 h-12 rounded-full inline-flex items-center justify-center transition-all duration-350 border ${
                  canNext
                    ? "bg-[#4e0b0c] border-[#d4c8b2]/35 text-[#f1ede4] hover:bg-[#f1ede4] hover:text-[#4e0b0c] cursor-pointer shadow-lg hover:scale-105"
                    : "bg-[#4e0b0c]/25 border-[#f1ede4]/12 text-[#f1ede4]/40 cursor-not-allowed"
                }`}
              >
                <ArrowDown size={18} strokeWidth={1.9} />
              </button>
            </div>

            {/* Wide 2-Column Editorial Dossier Stack (Auto-Height Grid + Touch Swipe on Mobile; Fixed Pinned Stack on Laptop!) */}
            <div
              ref={deckStackRef}
              onTouchStart={(e) => {
                touchStartXRef.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartXRef.current === null) return;
                const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
                const dx = endX - touchStartXRef.current;
                touchStartXRef.current = null;
                if (Math.abs(dx) > 44) {
                  jumpToCard(dx < 0 ? activeIndex + 1 : activeIndex - 1);
                }
              }}
              className="relative w-full grid lg:flex lg:items-center lg:justify-center lg:h-[min(480px,65vh)] lg:min-h-[380px] will-change-transform"
            >
              {EVENTS_LIST.map((ev, idx) => {
                const cardStyle = getWideSpreadStyle(idx, activeIndex);
                return (
                  <article
                    key={ev.id}
                    style={{
                      ...cardStyle,
                      transition:
                        "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.45s ease",
                    }}
                    className="col-start-1 row-start-1 lg:absolute lg:inset-x-0 mx-auto w-full max-w-[1000px] 2xl:max-w-[1120px] lg:h-full rounded-[20px] sm:rounded-[24px] bg-[#f1ede4] text-[#2a1415] shadow-[0_34px_75px_-28px_rgba(42,20,21,0.58)] border border-[#4e0b0c]/14 overflow-hidden grid grid-cols-1 lg:grid-cols-12 select-none"
                  >
                    {/* Left 7 cols: Clean Full-Bleed Event Photograph */}
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(ev)}
                      aria-label={`Inspect ${ev.title} dossier`}
                      className="group relative lg:col-span-7 h-[185px] min-[400px]:h-[210px] sm:h-[250px] lg:h-full w-full overflow-hidden bg-[#4e0b0c] cursor-pointer text-left"
                    >
                      <SafeImage
                        src={ev.image}
                        alt={ev.imageAlt}
                        loading={idx === 0 ? "eager" : "lazy"}
                        fallbackTitle={ev.title}
                        className="w-full h-full object-cover object-center transition-transform duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#360708]/72 via-transparent to-transparent" />
                      <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 bg-[#f1ede4]/94 text-[#4e0b0c] font-serif italic font-semibold text-sm sm:text-lg px-3 sm:px-3.5 py-0.5 rounded-[3px] shadow-sm">
                        {ev.edition}
                      </div>
                      <span className="absolute bottom-3.5 left-4 right-4 sm:bottom-4 sm:left-5 sm:right-5 font-arch font-bold text-[11px] sm:text-sm uppercase tracking-[0.14em] text-[#f1ede4]">
                        {ev.highlightMeta}
                      </span>
                    </button>

                    {/* Right 5 cols: Locked Hierarchy & Fixed Footer Bar (Zero Button Jumping!) */}
                    <div className="lg:col-span-5 p-5 sm:p-8 lg:p-9 flex flex-col justify-between gap-4 lg:gap-0">
                      <div className="flex flex-col gap-2.5 sm:gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <span className="font-arch font-bold text-[11px] sm:text-xs uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#6a494a]">
                            {ev.dateLabel} | {ev.statusLabel}
                          </span>
                          <span className="font-monument font-bold text-2xl sm:text-3xl leading-none text-[#4e0b0c]">
                            {ev.shortNum}
                          </span>
                        </div>

                        <h3 className="font-display font-bold text-[clamp(1.6rem,6vw,2.1rem)] sm:text-[clamp(1.85rem,3vw,2.65rem)] leading-[1.04] text-[#4e0b0c]">
                          {ev.title}
                        </h3>

                        <p className="font-body text-[0.92rem] sm:text-[1.02rem] leading-[1.6] sm:leading-[1.68] text-[#5d4546]">
                          {ev.summary}
                        </p>
                      </div>

                      {/* Fixed-height bottom bar so buttons sit at exact same pixel on every card */}
                      <div className="pt-3.5 sm:pt-4 border-t border-[#4e0b0c]/14 min-h-[48px] sm:min-h-[52px] flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedEvent(ev)}
                          className="editorial-link font-serif italic font-semibold text-lg sm:text-xl text-[#4e0b0c] hover:text-[#6a494a] cursor-pointer whitespace-nowrap"
                        >
                          Inspect dossier →
                        </button>

                        {ev.hasDedicatedSite && ev.href ? (
                          <a
                            href={ev.href}
                            target="_blank"
                            rel="noreferrer"
                            className="diplomatic-btn inline-flex items-center gap-1.5 bg-[#4e0b0c] text-[#f1ede4] hover:bg-[#6a494a] font-arch font-bold text-[11px] uppercase tracking-[0.12em] px-4 py-2 rounded-full whitespace-nowrap"
                          >
                            <span>Visit site</span>
                            <ArrowUpRight size={13} aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="font-arch text-[11px] uppercase tracking-[0.14em] text-[#6a494a]/75">
                            {ev.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Fixed Right Counter (Desktop/Laptop) */}
            <div className="hidden lg:flex flex-col items-center justify-center gap-1 font-monument font-semibold text-base text-[#f1ede4]">
              <span>{activeIndex + 1}</span>
              <span className="opacity-45">/</span>
              <span>{EVENTS_LIST.length}</span>
            </div>
          </div>
          </div>
        </section>
      </div>

      {/* Event Dossier Modal (Portaled directly to document.body for flawless viewport centering) */}
      {selectedEvent &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-modal-title"
            data-lenis-prevent
            className="animate-modal-backdrop fixed inset-0 z-[95] bg-[#360708]/80 backdrop-blur-[4px] flex items-center justify-center p-4 sm:p-6"
            onClick={() => setSelectedEvent(null)}
          >
            <div
              className="animate-modal-sheet bg-[#f1ede4] text-[#2a1415] max-w-2xl w-full rounded-[24px] overflow-hidden shadow-2xl border border-[#4e0b0c]/18 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative aspect-[16/9] w-full bg-[#4e0b0c]">
                <SafeImage
                  src={selectedEvent.image}
                  alt={selectedEvent.imageAlt}
                  fallbackTitle={selectedEvent.title}
                  className="w-full h-full object-cover object-center"
                />
                <button
                  type="button"
                  aria-label="Close event dossier"
                  onClick={() => setSelectedEvent(null)}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#4e0b0c]/90 text-[#f1ede4] hover:bg-[#6a494a] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 sm:p-8 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-block bg-[#d4c8b2] text-[#4e0b0c] font-serif italic font-semibold text-lg px-3.5 py-0.5 rounded-[3px]">
                    {selectedEvent.edition}
                  </span>
                  <span className="font-arch font-semibold text-xs uppercase tracking-[0.14em] text-[#6a494a]">
                    {selectedEvent.category} | {selectedEvent.statusLabel}
                  </span>
                </div>

                <h3 id="event-modal-title" className="font-display font-bold text-4xl leading-tight text-[#4e0b0c]">
                  {selectedEvent.title}
                </h3>

                <div className="flex flex-wrap gap-6 text-sm text-[#5d4546] font-body">
                  <span className="inline-flex items-center gap-2">
                    <Calendar size={15} className="text-[#4e0b0c]" aria-hidden="true" />
                    {selectedEvent.dateLabel}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <MapPin size={15} className="text-[#4e0b0c]" aria-hidden="true" />
                    {selectedEvent.location}
                  </span>
                </div>

                <p className="font-body text-[1.06rem] leading-[1.74] text-[#2a1415]">
                  {selectedEvent.summary}
                </p>

                <p className="font-arch font-bold text-sm uppercase tracking-[0.12em] text-[#4e0b0c] pt-3 border-t border-[#4e0b0c]/14">
                  {selectedEvent.highlightMeta}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  {selectedEvent.hasDedicatedSite && selectedEvent.href && (
                    <a
                      href={selectedEvent.href}
                      target="_blank"
                      rel="noreferrer"
                      className="diplomatic-btn inline-flex items-center gap-2 bg-[#4e0b0c] text-[#f1ede4] hover:bg-[#6a494a] font-arch font-bold text-xs uppercase tracking-[0.14em] px-6 py-3 rounded-full"
                    >
                      <span>Visit {selectedEvent.linkLabel}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    className="font-body text-sm font-medium text-[#5d4546] hover:text-[#4e0b0c] cursor-pointer"
                  >
                    Close dossier
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
