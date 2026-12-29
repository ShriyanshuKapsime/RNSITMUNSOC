import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, ArrowUp, Eye, X } from "lucide-react";
import { COMMITTEE_WINGS, type ClubCommitteeWing } from "../data/societyData";
import {
  CINEMA_EASE,
  SCRUB_WEIGHT,
  getGsap,
  pauseSmoothScroll,
  smoothScrollTo,
} from "../lib/gsapSetup";
import { computePinnedChapterScrollY } from "../utils/motionMath";
import { EngravedMeridianDial, WingCardIllustration } from "./DiplomaticArt";

function getStackedWingStyle(idx: number, activeIndex: number) {
  const tilts = [0, -2.8, 2.5, -2.2, 2.0, -1.6];
  if (idx > activeIndex) {
    return {
      transform: "translate3d(0, 118%, 0) rotate(3deg) scale(0.96)",
      opacity: 0,
      zIndex: 20 + idx,
      pointerEvents: "none" as const,
    };
  }
  if (idx === activeIndex) {
    const tilt = idx === 0 ? 0 : tilts[idx % tilts.length] * 0.4;
    return {
      transform: `translate3d(0, 0, 0) rotate(${tilt}deg) scale(1)`,
      opacity: 1,
      zIndex: 20 + idx,
      pointerEvents: "auto" as const,
    };
  }
  const depth = activeIndex - idx;
  const tilt = tilts[idx % tilts.length] || -2.2;
  const scale = Math.max(0.89, 1 - depth * 0.025);
  return {
    transform: `translate3d(0, ${-depth * 5}px, 0) rotate(${tilt}deg) scale(${scale})`,
    opacity: depth > 3 ? 0 : 0.94,
    zIndex: 20 + idx,
    pointerEvents: "none" as const,
  };
}

export function WingsDeckSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const deckSectionRef = useRef<HTMLDivElement>(null);
  const triggerBoundsRef = useRef<{ start: number; end: number } | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedWing, setSelectedWing] = useState<ClubCommitteeWing | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      gsap.from(".wings-intro-title", {
        y: 34,
        opacity: 0,
        duration: 1.05,
        stagger: 0.12,
        ease: CINEMA_EASE,
        clearProps: "transform",
        scrollTrigger: {
          trigger: introRef.current,
          start: "top 80%",
          once: true,
        },
      });

      // Pin the 6-card collector deck ONLY on Desktop/Laptop (>= 1024px); instant tap navigation on Mobile/Tablet!
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const st = ScrollTrigger.create({
          trigger: deckSectionRef.current,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 2.8)}`,
          pin: true,
          scrub: SCRUB_WEIGHT,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(
              COMMITTEE_WINGS.length - 1,
              Math.round(self.progress * (COMMITTEE_WINGS.length - 1))
            );
            setActiveIndex(idx);
          },
        });

        triggerBoundsRef.current = { start: st.start, end: st.end };
        const onRefresh = () => {
          triggerBoundsRef.current = { start: st.start, end: st.end };
        };
        ScrollTrigger.addEventListener("refresh", onRefresh);
        return () => {
          triggerBoundsRef.current = null;
          ScrollTrigger.removeEventListener("refresh", onRefresh);
        };
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    pauseSmoothScroll(Boolean(selectedWing));
    if (!selectedWing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedWing(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedWing]);

  const jumpToWing = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(COMMITTEE_WINGS.length - 1, targetIdx));
    setActiveIndex(clamped);
    const bounds = triggerBoundsRef.current;
    if (bounds) {
      const y = computePinnedChapterScrollY(
        bounds.start,
        bounds.end,
        clamped,
        COMMITTEE_WINGS.length
      );
      smoothScrollTo(y);
    }
  };

  const activeWing = COMMITTEE_WINGS[activeIndex];
  const canPrev = activeIndex > 0;
  const canNext = activeIndex < COMMITTEE_WINGS.length - 1;

  return (
    <section
      id="team"
      ref={sectionRef}
      data-nav-theme="alabaster"
      className="relative bg-[#f1ede4] text-[#2a1415] overflow-x-clip"
    >
      {/* Editorial Intro with Subtle Engraved Compass Dials */}
      <div
        ref={introRef}
        className="relative max-w-[1440px] mx-auto pt-14 sm:pt-28 pb-8 sm:pb-14 flex items-center justify-center min-h-[280px] sm:min-h-[420px] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -left-24 top-1/2 -translate-y-1/2 opacity-30 animate-spin-very-slow pointer-events-none"
        >
          <EngravedMeridianDial stroke="#6A494A" className="w-80 h-80" />
        </div>

        <div
          aria-hidden="true"
          className="hidden sm:block absolute -right-24 top-1/2 -translate-y-1/2 opacity-30 animate-spin-reverse-slow pointer-events-none"
        >
          <EngravedMeridianDial stroke="#4E0B0C" className="w-80 h-80" />
        </div>

        <div className="relative z-10 text-center px-6 flex flex-col items-center">
          <span className="wings-intro-title inline-block -rotate-1 bg-[#d4c8b2] text-[#4e0b0c] font-serif italic font-medium text-xl px-4 py-1 rounded-[3px] mb-4">
            Six Specialized Wings
          </span>

          <h2 className="wings-intro-title font-monument font-normal uppercase text-[clamp(2.8rem,7.2vw,6rem)] leading-[0.92] tracking-[0.03em] text-[#4e0b0c]">
            Secretariat
          </h2>

          <p className="wings-intro-title mt-1 font-serif italic text-[clamp(2.2rem,5.4vw,4.5rem)] leading-[0.96] text-[#6a494a]">
            craft &amp; diplomacy
          </p>

          <p className="wings-intro-title font-body text-base sm:text-lg text-[#5d4546] max-w-md mt-5 leading-relaxed">
            Built by students, organized like a diplomatic mission—six specialized wings powering
            every conference, press desk, and civic drive.
          </p>
        </div>
      </div>

      {/* Pinned Old Bordeaux Collector Deck (Pinned on Desktop; Compact Native Flow on Mobile) */}
      <div
        ref={deckSectionRef}
        className="relative lg:min-h-[100svh] flex flex-col justify-between pt-8 sm:pt-14 lg:pt-20 pb-12 lg:pb-10 px-4 sm:px-10 bg-[#f1ede4] overflow-hidden"
      >
        <div className="max-w-[1160px] w-full mx-auto my-auto grid grid-cols-1 md:grid-cols-12 items-center gap-5 sm:gap-6">
          {/* Left: Stacked Circular Up / Down Controls */}
          <div className="md:col-span-3 flex md:flex-col items-center justify-center gap-3 sm:gap-4 order-2 md:order-1">
            <button
              type="button"
              onClick={() => jumpToWing(activeIndex - 1)}
              disabled={!canPrev}
              aria-label="Previous wing card"
              className={`w-11 h-11 sm:w-13 sm:h-13 rounded-full inline-flex items-center justify-center transition-all duration-350 ${
                canPrev
                  ? "bg-[#4e0b0c] text-[#f0ede7] hover:bg-[#6a494a] cursor-pointer shadow-lg hover:scale-105"
                  : "bg-[#4e0b0c]/22 text-[#f0ede7]/70 cursor-not-allowed"
              }`}
            >
              <ArrowUp size={18} strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => jumpToWing(activeIndex + 1)}
              disabled={!canNext}
              aria-label="Next wing card"
              className={`w-11 h-11 sm:w-13 sm:h-13 rounded-full inline-flex items-center justify-center transition-all duration-350 ${
                canNext
                  ? "bg-[#4e0b0c] text-[#f0ede7] hover:bg-[#6a494a] cursor-pointer shadow-lg hover:scale-105"
                  : "bg-[#4e0b0c]/22 text-[#f0ede7]/70 cursor-not-allowed"
              }`}
            >
              <ArrowDown size={18} strokeWidth={1.8} />
            </button>
          </div>

          {/* Center: Stacking Old Bordeaux Collector Cards with Intaglio Line Engravings */}
          <div className="md:col-span-6 relative h-[405px] min-[400px]:h-[445px] sm:h-[515px] flex items-center justify-center order-1 md:order-2">
            {COMMITTEE_WINGS.map((wing, idx) => {
              const style = getStackedWingStyle(idx, activeIndex);
              return (
                <article
                  key={wing.index}
                  style={{
                    ...style,
                    transition:
                      "transform 0.82s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.45s ease",
                  }}
                  className="absolute w-full max-w-[395px] h-[395px] min-[400px]:h-[435px] sm:h-[502px] rounded-[20px] sm:rounded-[22px] bg-[#4e0b0c] text-[#f0ede7] p-5 sm:p-8 shadow-[0_34px_75px_-30px_rgba(78,11,12,0.58)] border border-[#d1c6b0]/28 flex flex-col justify-between select-none"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display font-medium text-xl min-[400px]:text-2xl sm:text-[1.85rem] leading-[1.1] text-[#f0ede7] max-w-[240px]">
                      {wing.shortName}
                    </h3>
                    <span className="font-monument text-2xl sm:text-3xl leading-none text-[#d1c6b0]">
                      {wing.shortNum}
                    </span>
                  </div>

                  <div className="flex-1 flex flex-col items-center justify-center my-1.5 sm:my-2">
                    <button
                      type="button"
                      onClick={() => setSelectedWing(wing)}
                      aria-label={`Inspect ${wing.name}`}
                      className="group cursor-pointer flex flex-col items-center"
                    >
                      <WingCardIllustration
                        motif={wing.motif}
                        stroke="#F0EDE7"
                        accent="#D1C6B0"
                        className="w-32 h-32 min-[400px]:w-40 min-[400px]:h-40 sm:w-48 sm:h-48 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-106"
                      />
                    </button>
                    <p className="font-body text-[0.88rem] sm:text-[0.95rem] leading-[1.52] sm:leading-[1.58] text-[#f0ede7]/84 text-center max-w-[295px] mt-1">
                      {wing.summary}
                    </p>
                  </div>

                  <div className="flex items-end justify-between gap-4">
                    <span className="font-monument text-2xl sm:text-3xl leading-none text-[#d1c6b0] rotate-180">
                      {wing.shortNum}
                    </span>

                    <div className="text-right">
                      <p className="font-display font-medium text-base sm:text-xl leading-none text-[#f0ede7]">
                        {wing.roleTag}
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedWing(wing)}
                        className="font-serif italic text-base sm:text-lg text-[#d1c6b0] hover:text-[#f0ede7] transition-colors mt-1 cursor-pointer"
                      >
                        Wing details →
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right: Counter + Circular Eye Inspect Button */}
          <div className="md:col-span-3 flex md:flex-col items-center justify-center gap-5 order-3">
            <div className="flex md:flex-col items-center gap-1 font-monument text-base text-[#4e0b0c]">
              <span>{activeIndex + 1}</span>
              <span className="opacity-45">/</span>
              <span>{COMMITTEE_WINGS.length}</span>
            </div>

            <button
              type="button"
              onClick={() => setSelectedWing(activeWing)}
              aria-label={`Inspect details for ${activeWing.name}`}
              className="w-14 h-14 rounded-full bg-[#4e0b0c] text-[#f0ede7] hover:bg-[#6a494a] inline-flex items-center justify-center transition-all duration-350 cursor-pointer shadow-lg hover:scale-108"
            >
              <Eye size={20} strokeWidth={1.8} />
            </button>
          </div>
        </div>

        {/* Wing Switcher Strip */}
        <div className="max-w-[1040px] w-full mx-auto pt-4 flex flex-wrap items-center justify-center gap-2">
          {COMMITTEE_WINGS.map((wing, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={wing.index}
                type="button"
                onClick={() => jumpToWing(idx)}
                className={`px-3.5 py-1.5 rounded-full font-arch text-xs font-semibold tracking-[0.08em] uppercase transition-all duration-350 cursor-pointer border ${
                  isActive
                    ? "bg-[#4e0b0c] border-[#4e0b0c] text-[#f0ede7] shadow-sm"
                    : "bg-[#f8f6f2] border-[#4e0b0c]/14 text-[#4e0b0c]/80 hover:border-[#4e0b0c]/35"
                }`}
              >
                {wing.shortNum} · {wing.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Wing Dossier Modal (Portaled to document.body for flawless viewport centering!) */}
      {selectedWing &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="wing-modal-title"
            data-lenis-prevent
            className="animate-modal-backdrop fixed inset-0 z-[95] bg-[#360708]/82 backdrop-blur-[3px] flex items-center justify-center p-4 sm:p-6"
            onClick={() => setSelectedWing(null)}
          >
            <div
              className="animate-modal-sheet bg-[#4e0b0c] text-[#f0ede7] max-w-lg w-full rounded-[24px] p-6 sm:p-9 shadow-2xl border border-[#d1c6b0]/32 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Close wing details"
                onClick={() => setSelectedWing(null)}
                className="absolute top-4 right-4 sm:top-5 sm:right-5 w-10 h-10 rounded-full bg-[#f0ede7]/12 text-[#f0ede7] hover:bg-[#d1c6b0] hover:text-[#4e0b0c] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="flex flex-col items-center text-center gap-4">
                <span className="font-serif italic text-xl sm:text-2xl text-[#d1c6b0]">
                  Wing {selectedWing.shortNum} · {selectedWing.roleTag}
                </span>

                <WingCardIllustration
                  motif={selectedWing.motif}
                  stroke="#F0EDE7"
                  accent="#D1C6B0"
                  className="w-36 h-36 sm:w-40 sm:h-40"
                />

                <h3 id="wing-modal-title" className="font-display font-medium text-2xl sm:text-3xl text-[#f0ede7]">
                  {selectedWing.name}
                </h3>

                <p className="font-body text-[0.98rem] sm:text-[1.06rem] leading-[1.72] text-[#f0ede7]/86">
                  {selectedWing.summary}
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedWing(null)}
                  className="mt-2 font-arch text-xs uppercase tracking-[0.16em] text-[#d1c6b0] hover:text-[#f0ede7] cursor-pointer"
                >
                  Close dossier
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
