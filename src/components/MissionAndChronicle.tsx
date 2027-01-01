import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { HISTORY_MILESTONES, SOCIETY_COPY } from "../data/societyData";
import { CINEMA_EASE, SCRUB_WEIGHT, getGsap } from "../lib/gsapSetup";
import { splitWords } from "../utils/motionMath";
import { getResponsiveSrcSet } from "../utils/responsiveImage";
import { OrganicBloomWaveSvg } from "./DiplomaticArt";
import { LadyJusticeScales } from "./LadyJusticeScales";
import { SafeImage } from "./SafeImage";

const loadChronicleGavel3D = () => import("./ChronicleGavel3D");
const ChronicleGavel3D = lazy(() =>
  loadChronicleGavel3D().then((m) => ({ default: m.ChronicleGavel3D }))
);

const QUOTE_WORDS = splitWords(SOCIETY_COPY.quote);

const ABOUT_PILLARS = [
  {
    index: "01",
    heading: "What We Are",
    body: "Founded in 2023, RNSIT Model United Nations Society is the institute's student-run parliamentary debate and diplomacy forum bringing international affairs and policy discourse to campus.",
  },
  {
    index: "02",
    heading: "How It Works & What Students Do",
    body: "Delegates represent nations across simulated UN committees, researching foreign policy, mastering Rules of Procedure, debating in caucuses, drafting resolutions, and hosting summits like RNSMUN, Nexus, and Atlas.",
  },
  {
    index: "03",
    heading: "How Students Participate & Contribute",
    body: "Open to every branch and experience level. Join weekly mock councils and workshops as a delegate, or contribute across six wings: Debate, Design, Photography, Documentation, Technical, and Social Media.",
  },
] as const;

export function MissionAndChronicle() {
  const containerRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const highlightBarRef = useRef<HTMLSpanElement>(null);
  const chronicleWrapRef = useRef<HTMLElement>(null);
  const ersatzShapeRef = useRef<HTMLDivElement>(null);
  const bloomSvgWrapRef = useRef<HTMLDivElement>(null);
  const chronicleInnerRef = useRef<HTMLDivElement>(null);
  const chronicleContentRef = useRef<HTMLDivElement>(null);
  const circleFrameRef = useRef<HTMLDivElement>(null);

  const [activeYearIdx, setActiveYearIdx] = useState(0);
  const [gavelStrikeSignal, setGavelStrikeSignal] = useState(0);
  const [impactRippleKey, setImpactRippleKey] = useState(0);
  const [mountGavel3D, setMountGavel3D] = useState(false);
  const pendingYearIdxRef = useRef<number | null>(null);

  // Pre-warm and mount 3D Three.js Gavel chunk cleanly as Chronicle approaches viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setMountGavel3D(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadChronicleGavel3D();
          setMountGavel3D(true);
          io.disconnect();
        }
      },
      { rootMargin: "700px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Queue a chapter change that visually enacts at the EXACT millisecond the gavel hits the block!
  const requestChapterChange = useCallback((nextIdx: number) => {
    pendingYearIdxRef.current = nextIdx;
    setGavelStrikeSignal((c) => c + 1);
  }, []);

  const handleGavelImpact = useCallback(() => {
    setImpactRippleKey((k) => k + 1);
    if (pendingYearIdxRef.current !== null) {
      setActiveYearIdx(pendingYearIdxRef.current);
      pendingYearIdxRef.current = null;
    }
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      // 1. About SplitText reveal
      gsap.from(".about-split .split-line-inner", {
        yPercent: 108,
        opacity: 0,
        duration: 1.0,
        stagger: 0.1,
        ease: CINEMA_EASE,
        clearProps: "transform",
        scrollTrigger: {
          trigger: aboutRef.current,
          start: "top 76%",
          once: true,
        },
      });

      // Animated Alabaster brushstroke highlighter sweep behind "dialogue,"
      if (highlightBarRef.current) {
        gsap.fromTo(
          highlightBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.1,
            delay: 0.24,
            ease: "power3.out",
            scrollTrigger: {
              trigger: aboutRef.current,
              start: "top 72%",
              once: true,
            },
          }
        );
      }

      // Scroll-scrubbed verbatim quote illumination
      const quoteWords = gsap.utils.toArray<HTMLElement>(".about-quote-word");
      gsap.fromTo(
        quoteWords,
        { opacity: 0.24 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: aboutRef.current,
            start: "top 68%",
            end: "bottom 75%",
            scrub: SCRUB_WEIGHT,
          },
        }
      );

      // 2. Plush Sky-Slate Organic Bloom Transition (Pin About Behind + Scale Bloom 0 -> 1 on Desktop/Laptop;
      // clean effortless non-pinned scroll on Mobile/Tablet < 1024px so there is zero awkward drag!)
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        if (aboutRef.current && chronicleInnerRef.current) {
          ScrollTrigger.create({
            trigger: aboutRef.current,
            start: "bottom bottom",
            endTrigger: chronicleInnerRef.current,
            end: "top top",
            pin: true,
            pinSpacing: false,
            invalidateOnRefresh: true,
          });
        }

        // 3. Pin Chronicle behind while Flagship Events glides in on Desktop/Laptop
        const eventsBody = document.getElementById("events-body");
        if (chronicleInnerRef.current && eventsBody) {
          ScrollTrigger.create({
            trigger: chronicleInnerRef.current,
            start: "bottom bottom",
            endTrigger: eventsBody,
            end: "top top",
            pin: true,
            pinSpacing: false,
            invalidateOnRefresh: true,
          });

          if (chronicleContentRef.current) {
            gsap.fromTo(
              chronicleContentRef.current,
              { scale: 1, opacity: 1 },
              {
                scale: 0.965,
                opacity: 0.44,
                ease: "none",
                scrollTrigger: {
                  trigger: eventsBody,
                  start: "top bottom",
                  end: "top top",
                  scrub: 0.25,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        }
      });

      if (bloomSvgWrapRef.current && ersatzShapeRef.current) {
        gsap.fromTo(
          bloomSvgWrapRef.current,
          { scale: 0 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ersatzShapeRef.current,
              start: "top bottom",
              end: "bottom bottom",
              scrub: 0,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // Pure GPU Circular Milestone Photo Bloom + Subtle Depth Watermark Parallax (zero scrubbed clip-path!)
      if (circleFrameRef.current) {
        gsap.fromTo(
          circleFrameRef.current,
          { scale: 0.86, opacity: 0.82 },
          {
            scale: 1,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: chronicleInnerRef.current,
              start: "top 84%",
              end: "top 24%",
              scrub: SCRUB_WEIGHT,
            },
          }
        );
      }

      gsap.fromTo(
        ".chronicle-year-ghost",
        { y: 34 },
        {
          y: -34,
          ease: "none",
          scrollTrigger: {
            trigger: chronicleInnerRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.55,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const activeMilestone = HISTORY_MILESTONES[activeYearIdx];

  return (
    <div ref={containerRef}>
      {/* ================================================================= */}
      {/* SECTION 2: SINGLE-SCREEN COMPACT ABOUT SECTION (#about)           */}
      {/* Fits strictly inside one 100svh viewport with zero overflow       */}
      {/* ================================================================= */}
      <section
        id="about"
        ref={aboutRef}
        data-nav-theme="linen"
        className="relative z-10 bg-[#f1ede4] lg:h-[100svh] lg:max-h-[900px] 2xl:max-h-[960px] flex items-center px-3 sm:px-6 lg:px-8 py-3 sm:py-4 overflow-x-clip"
      >
        <div className="relative z-10 max-w-[1380px] 2xl:max-w-[1480px] w-full lg:h-full mx-auto bg-[#d4c8b2] text-[#2a1415] rounded-[22px] sm:rounded-[32px] px-5 sm:px-9 lg:px-11 pt-12 sm:pt-16 lg:pt-[82px] pb-0 shadow-[0_32px_70px_-40px_rgba(78,11,12,0.28)] overflow-hidden flex flex-col justify-center">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch lg:h-full">
            {/* Left 4 cols: About Tag, Headline, Charter Quote & Key Numbers */}
            <div className="lg:col-span-4 flex flex-col items-start justify-between lg:pb-6">
              <div>
                <span className="inline-block -rotate-1 bg-[#f1ede4] text-[#4e0b0c] font-serif italic font-semibold text-base sm:text-lg leading-none px-3.5 py-1 rounded-[3px] mb-3">
                  About the Society
                </span>

                <h2 className="about-split font-display font-bold text-[clamp(1.7rem,2.6vw,2.55rem)] leading-[0.98] tracking-[-0.02em] text-[#4e0b0c]">
                  <span className="split-line-mask">
                    <span className="split-line-inner">Reshaping</span>
                  </span>
                  <span className="split-line-mask">
                    <span className="split-line-inner">
                      <span className="relative inline-block px-2 -mx-1">
                        <span
                          ref={highlightBarRef}
                          aria-hidden="true"
                          style={{ transformOrigin: "left center" }}
                          className="absolute inset-0 top-[10%] bottom-[4%] bg-[#f1ede4] rounded-[4px] z-0 will-change-transform"
                        />
                        <span className="relative z-10 font-serif italic font-semibold text-[#4e0b0c]">
                          dialogue,
                        </span>
                      </span>
                    </span>
                  </span>
                  <span className="split-line-mask">
                    <span className="split-line-inner">forging global</span>
                  </span>
                  <span className="split-line-mask">
                    <span className="split-line-inner">voices.</span>
                  </span>
                </h2>

                <blockquote className="mt-4 pt-3 border-t border-[#4e0b0c]/18 font-serif italic font-semibold text-[clamp(0.98rem,1.22vw,1.22rem)] leading-[1.28] text-[#4e0b0c]">
                  “
                  {QUOTE_WORDS.map((word, idx) => (
                    <span
                      key={`${word}-${idx}`}
                      className="about-quote-word inline-block mr-[0.24em]"
                    >
                      {word}
                    </span>
                  ))}
                  ”
                </blockquote>
              </div>

              <div className="mt-4 pt-3 border-t border-[#4e0b0c]/16 w-full grid grid-cols-3 gap-3">
                {SOCIETY_COPY.stats.map((stat) => (
                  <div key={stat.label}>
                    <div className="font-monument font-bold text-xl sm:text-2xl text-[#4e0b0c] leading-none">
                      {stat.value}
                    </div>
                    <div className="font-arch font-bold text-[9.5px] uppercase tracking-[0.13em] text-[#6a494a] mt-1">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Middle 4 cols: Compact 3-Part MUN Guide */}
            <div className="lg:col-span-4 flex flex-col justify-center divide-y divide-[#4e0b0c]/18 border-t border-[#4e0b0c]/22 lg:pb-6">
              {ABOUT_PILLARS.map((pillar) => (
                <div key={pillar.index} className="py-2.5 sm:py-3 first:pt-2.5 last:pb-0 flex flex-col gap-0.5">
                  <div className="flex items-baseline gap-2">
                    <span className="font-monument font-bold text-[11px] text-[#6a494a]">
                      {pillar.index}
                    </span>
                    <h3 className="font-display font-bold text-base sm:text-[1.02rem] leading-snug text-[#4e0b0c]">
                      {pillar.heading}
                    </h3>
                  </div>
                  <p className="font-body text-[0.83rem] sm:text-[0.86rem] leading-[1.46] text-[#2a1415]/90 pl-5">
                    {pillar.body}
                  </p>
                </div>
              ))}
            </div>

            {/* Right 4 cols: Photorealistic Lady Justice with Real-Time Swinging Brass Scales */}
            <div className="lg:col-span-4 flex items-end justify-center lg:justify-end pl-0 sm:pl-2 lg:pl-4 lg:-mr-6 overflow-visible">
              <LadyJusticeScales
                triggerRef={aboutRef}
                className="w-full max-w-[240px] min-[400px]:max-w-[275px] sm:max-w-[295px] lg:max-w-[335px] xl:max-w-[375px] 2xl:max-w-[405px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 3: PLUSH SKY-SLATE BLOOM -> OUR CHRONICLE (2023–2026)     */}
      {/* Pins cleanly behind while Events' Amphitheater Curtain rises up!  */}
      {/* ================================================================= */}
      <section
        id="chronicle"
        ref={chronicleWrapRef}
        className="relative z-20 overflow-x-clip"
      >
        {/* Oversized 120%-width Plush Rounded Organic Bloom Wave */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 w-[120%] -ml-[10%] pointer-events-none z-10"
        >
          <div
            ref={bloomSvgWrapRef}
            style={{ transformOrigin: "top center", willChange: "transform" }}
          >
            <OrganicBloomWaveSvg fill="#C8D5DE" />
          </div>
        </div>

        {/* Transparent scroll-trigger spacer matching the blooming upper lobes (compact on mobile, capped on 2xl ultrawide!) */}
        <div ref={ersatzShapeRef} className="h-[22vw] min-h-[78px] lg:h-[34vw] lg:min-h-[200px] 2xl:max-h-[490px] pointer-events-none" />

        {/* Sky-Slate Chronicle Single-Screen Stage — Clean, Uncluttered, Gavel-Driven */}
        <div
          id="chronicle-body"
          ref={chronicleInnerRef}
          data-nav-theme="sky"
          className="relative z-20 bg-[#c8d5de] text-[#2a1415] lg:min-h-[100svh] flex items-center pt-12 sm:pt-20 lg:pt-30 pb-14 px-4 sm:px-10 md:pr-14 overflow-hidden"
        >
          {/* Monumental Architectural Ghost Year Watermark Drifting in Soft Depth Parallax */}
          <div
            aria-hidden="true"
            className="chronicle-year-ghost pointer-events-none select-none absolute -right-4 sm:right-8 top-10 lg:top-20 z-0 font-hero text-[clamp(6.5rem,24vw,18rem)] leading-none tracking-[0.04em] text-[#4e0b0c]/[0.055] will-change-transform"
          >
            {activeMilestone.year}
          </div>

          <div
            ref={chronicleContentRef}
            className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center will-change-transform"
          >
            {/* Left: Circular Milestone Photo framed by Interactive 4-Year Chronology Arc + Gavel Resonance Pulse */}
            <div className="lg:col-span-6 flex items-center justify-center">
              <div className="relative flex items-center justify-center">
                {/* Acoustic Resonance Ripple expanding smoothly outward on every Gavel Strike */}
                {impactRippleKey > 0 && (
                  <span
                    key={impactRippleKey}
                    aria-hidden="true"
                    className="animate-gavel-ripple pointer-events-none absolute -inset-2 rounded-full border-2 border-[#4e0b0c]/45 z-0"
                  />
                )}

                {/* Connected 4-Chapter Orbital Chronology Progress Ring (Replaces old spinning dashed ring!) */}
                <svg
                  viewBox="0 0 460 460"
                  fill="none"
                  aria-hidden="true"
                  className="absolute -inset-6 sm:-inset-8 w-[calc(100%+3rem)] sm:w-[calc(100%+4rem)] h-[calc(100%+3rem)] sm:h-[calc(100%+4rem)] pointer-events-none z-10"
                >
                  {/* Subtle full perimeter hairline track */}
                  <circle
                    cx="230"
                    cy="230"
                    r="214"
                    stroke="#4E0B0C"
                    strokeWidth="1"
                    opacity="0.18"
                  />
                  {/* Sweeping active chronology progress arc (25% / 50% / 75% / 100%) */}
                  <circle
                    cx="230"
                    cy="230"
                    r="214"
                    stroke="#4E0B0C"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 214}
                    strokeDashoffset={
                      2 * Math.PI * 214 * (1 - (activeYearIdx + 1) / HISTORY_MILESTONES.length)
                    }
                    transform="rotate(-90 230 230)"
                    style={{
                      transition: "stroke-dashoffset 0.85s cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  />
                  {/* 4 Cardinal Chronology Nodes synced to 2023, 2024, 2025, 2026 */}
                  {HISTORY_MILESTONES.map((m, idx) => {
                    const angleDeg = -90 + ((idx + 1) / HISTORY_MILESTONES.length) * 360;
                    const rad = (angleDeg * Math.PI) / 180;
                    const nx = 230 + Math.cos(rad) * 214;
                    const ny = 230 + Math.sin(rad) * 214;
                    const reached = idx <= activeYearIdx;
                    const current = idx === activeYearIdx;
                    return (
                      <g key={m.year}>
                        {current && (
                          <circle
                            cx={nx}
                            cy={ny}
                            r="10"
                            fill="#F1EDE4"
                            stroke="#4E0B0C"
                            strokeWidth="1.5"
                            opacity="0.92"
                          />
                        )}
                        <circle
                          cx={nx}
                          cy={ny}
                          r={current ? 4.5 : 3.5}
                          fill={reached ? "#4E0B0C" : "#F1EDE4"}
                          stroke="#4E0B0C"
                          strokeWidth="1.4"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Retained Crisp Circular Milestone Photograph */}
                <div
                  ref={circleFrameRef}
                  className="relative z-20 w-[225px] h-[225px] min-[400px]:w-[260px] min-[400px]:h-[260px] sm:w-[360px] sm:h-[360px] lg:w-[405px] lg:h-[405px] rounded-full overflow-hidden bg-[#4e0b0c] shadow-[0_34px_75px_-30px_rgba(78,11,12,0.42)] ring-2 ring-[#f1ede4]/75 will-change-transform"
                >
                  {HISTORY_MILESTONES.map((milestone, idx) => {
                    const isActive = idx === activeYearIdx;
                    return (
                      <div
                        key={milestone.year}
                        className="absolute inset-0 transition-all duration-750 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{
                          opacity: isActive ? 1 : 0,
                          transform: `scale(${isActive ? 1 : 1.1})`,
                          pointerEvents: isActive ? "auto" : "none",
                        }}
                      >
                        <SafeImage
                          src={milestone.image}
                          srcSet={getResponsiveSrcSet(milestone.image)}
                          sizes="(max-width: 640px) 260px, 410px"
                          alt={milestone.imageAlt}
                          loading={idx === 0 ? "eager" : "lazy"}
                          fallbackTitle={milestone.title}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Uncluttered Chronicle Narrative + Gavel AS the Next Chapter Button */}
            <div className="lg:col-span-6 flex flex-col items-start gap-5">
              <span className="inline-block -rotate-1 bg-[#f1ede4] text-[#4e0b0c] font-serif italic font-semibold text-2xl px-4 py-1 rounded-[3px]">
                Our Chronicle, 2023 to 2026
              </span>

              <div
                role="tablist"
                aria-label="Society chronicle by year"
                className="flex items-center gap-1 sm:gap-1.5 bg-[#f1ede4]/75 p-1 sm:p-1.5 rounded-full border border-[#4e0b0c]/14"
              >
                {HISTORY_MILESTONES.map((milestone, idx) => {
                  const isActive = idx === activeYearIdx;
                  return (
                    <button
                      key={milestone.year}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => requestChapterChange(idx)}
                      className={`px-3 min-[400px]:px-4 sm:px-5 py-1.5 rounded-full font-monument font-semibold text-xs min-[400px]:text-sm sm:text-base transition-all duration-350 cursor-pointer ${
                        isActive
                          ? "bg-[#4e0b0c] text-[#f1ede4] shadow-sm"
                          : "text-[#4e0b0c]/75 hover:text-[#4e0b0c]"
                      }`}
                    >
                      {milestone.year}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <p className="font-serif italic font-semibold text-2xl text-[#6a494a]">
                  {activeMilestone.year} | {activeMilestone.tag}
                </p>

                <h2 className="font-display font-bold text-[clamp(2rem,3.4vw,2.95rem)] leading-[1.08] text-[#4e0b0c]">
                  {activeMilestone.title}
                </h2>

                <p className="font-body text-[1.05rem] sm:text-[1.12rem] leading-[1.72] text-[#2a1415]/90 max-w-xl">
                  {activeMilestone.note}
                </p>
              </div>

              {/* Editorial Chronicle Control Row: Quiet Secondary Prev Link + Standalone Commanding 3D Gavel */}
              <div className="pt-4 mt-1 border-t border-[#4e0b0c]/16 w-full max-w-xl flex items-center justify-between gap-2 sm:gap-6">
                <button
                  type="button"
                  aria-label="Previous chapter"
                  onClick={() =>
                    requestChapterChange(
                      (activeYearIdx - 1 + HISTORY_MILESTONES.length) % HISTORY_MILESTONES.length
                    )
                  }
                  className="editorial-link inline-flex items-center gap-2 py-2 font-arch font-bold text-xs uppercase tracking-[0.18em] text-[#6a494a] hover:text-[#4e0b0c] transition-colors cursor-pointer shrink-0"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>Prev</span>
                </button>

                {mountGavel3D ? (
                  <Suspense
                    fallback={
                      <div className="w-[205px] min-[400px]:w-[235px] sm:w-[285px] h-[140px] sm:h-[180px] shrink-0" />
                    }
                  >
                    <ChronicleGavel3D
                      externalStrikeSignal={gavelStrikeSignal}
                      onGavelClick={() => {
                        const baseIdx = pendingYearIdxRef.current ?? activeYearIdx;
                        requestChapterChange((baseIdx + 1) % HISTORY_MILESTONES.length);
                      }}
                      onStrikeImpact={handleGavelImpact}
                      nextYearLabel={
                        HISTORY_MILESTONES[(activeYearIdx + 1) % HISTORY_MILESTONES.length].year
                      }
                    />
                  </Suspense>
                ) : (
                  <div className="w-[205px] min-[400px]:w-[235px] sm:w-[285px] h-[140px] sm:h-[180px] shrink-0" />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
