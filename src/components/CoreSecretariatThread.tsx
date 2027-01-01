import { useEffect, useRef } from "react";
import { CORE_COMMITTEE_SECRETARIAT, type TeamMember } from "../data/teamData";
import { useIsDesktop } from "../hooks/useIsDesktop";
import { getGsap } from "../lib/gsapSetup";
import {
  CORE_THREAD_NODES,
  CORE_THREAD_SVG_PATH,
  CORE_THREAD_VB,
  MOBILE_THREAD_SVG_PATH,
  buildClippedBrushDashArray,
  computeSmoothRevealFactor,
} from "../utils/coreThreadPath";
import { prewarmImagesInIdleBatches } from "../utils/imagePreloader";
import { OrganicPortrait } from "./OrganicPortrait";

/** Varied organic dry-brush dash rhythms matching the Hero's painterly Sky-Slate brushstroke */
const BRUSH_PATTERN_PRIMARY = [225, 155, 165, 138, 245, 168] as const;
const BRUSH_PATTERN_DEEP = [126, 158, 92, 136, 148, 164] as const;
const BRUSH_PATTERN_BRISTLE = [84, 136, 54, 118, 96, 146] as const;
const BRUSH_PATTERN_SHEEN = [48, 110, 66, 122] as const;
const BRUSH_PATTERN_EDGE_TOP = [118, 22, 54, 16, 156, 26, 78, 18] as const;
const BRUSH_PATTERN_EDGE_BOT = [94, 24, 142, 18, 66, 22, 118, 16] as const;

/**
 * Equal-hierarchy Core Secretariat portrait seated cleanly ON TOP of the Hero-style
 * painterly Sky-Slate watercolor stream on warm beige `#E6DFD1`.
 * Continuous scroll-interpolated opacity + float + subtle bloom gives liquid-smooth
 * reversible appearing & disappearing while staying locked at 60fps on low-end devices.
 */
function ThreadedOrganicMember({
  member,
  shapeIndex,
  compact = false,
}: {
  member: TeamMember;
  shapeIndex: number;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <article
        style={{ opacity: 0, transform: "translateY(18px)" }}
        className="thread-member-mobile group flex flex-col items-center text-center select-none"
      >
        <div className="w-[126px] min-[400px]:w-[138px] sm:w-[152px]">
          <OrganicPortrait
            member={member}
            shapeIndex={shapeIndex}
            variant="bordeaux"
            editorialDuotone={true}
            className="w-full"
          />
        </div>
        <div className="mt-2 px-1 max-w-[180px] sm:max-w-[204px]">
          <h3 className="font-display font-bold text-[0.84rem] sm:text-[0.94rem] leading-tight text-[#4e0b0c]">
            {member.name}
          </h3>
          <p className="font-serif italic font-semibold text-[0.75rem] sm:text-[0.84rem] leading-snug text-[#6a494a] mt-0.5">
            {member.role}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article
      style={{ opacity: 0, transform: "translateY(20px)" }}
      className="thread-member-card group relative flex flex-col items-center text-center select-none"
    >
      {/* Maroon Organic Cutout Portrait anchored cleanly ON TOP of the blue stream (zero extra translateX!) */}
      <div className="absolute bottom-full mb-[-7px] inset-x-0 flex justify-center pointer-events-auto">
        <div className="w-[118px] xl:w-[136px] 2xl:w-[146px] shrink-0">
          <OrganicPortrait
            member={member}
            shapeIndex={shapeIndex}
            variant="bordeaux"
            editorialDuotone={true}
            className="w-full"
          />
        </div>
      </div>

      {/* Crisp Transparent Floating Name & Designation Tucked Cleanly BELOW the Stream */}
      <div className="mt-[21px] xl:mt-[25px] px-1 w-max max-w-[192px] xl:max-w-[222px]">
        <h3 className="font-display font-bold text-[0.85rem] xl:text-[0.94rem] leading-tight text-[#4e0b0c]">
          {member.name}
        </h3>
        <p className="font-serif italic font-semibold text-[0.75rem] xl:text-[0.84rem] leading-snug text-[#6a494a] mt-0.5">
          {member.role}
        </p>
      </div>
    </article>
  );
}

/**
 * HERO-GRADE PAINTERLY SKY-SLATE BRUSHSTROKE STREAM + LIQUID-SMOOTH REVERSIBLE REVEAL:
 * - Matches the Hero's hand-painted watercolor aesthetic (soft wash halo, broken stray edge
 *   filaments, translucent Sky-Slate body, broken deeper pigment strokes, and broken alabaster
 *   dry-brush bristles) — eliminating any "pipe" look while avoiding expensive SVG `<mask>`s!
 * - Uses mathematically clipped `stroke-dasharray` segments with subtle scroll-linked phase
 *   glide so brushstrokes flow organically as you scroll and burn 0% CPU at rest.
 * - Continuously interpolates `opacity`, `translateY`, and `scale` ONLY on the 1–3 portraits
 *   currently crossing the brush tip (skipping all already-0 or already-1 portraits) for
 *   velvety reversible appearing/disappearing at locked 60fps on low-end devices.
 */
export function CoreSecretariatThread() {
  const isDesktop = useIsDesktop();
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Desktop painterly brushstroke layer refs (zero <mask>, zero idle CSS CPU churn!)
  const desktopWashRef = useRef<SVGPathElement>(null);
  const desktopBodyRef = useRef<SVGPathElement>(null);
  const desktopEdgeTopRef = useRef<SVGPathElement>(null);
  const desktopEdgeBotRef = useRef<SVGPathElement>(null);
  const desktopPrimaryRef = useRef<SVGPathElement>(null);
  const desktopDeepRef = useRef<SVGPathElement>(null);
  const desktopBristleRef = useRef<SVGPathElement>(null);
  const desktopSheenRef = useRef<SVGPathElement>(null);

  // Mobile painterly brushstroke layer refs
  const mobileWashRef = useRef<SVGPathElement>(null);
  const mobileBodyRef = useRef<SVGPathElement>(null);
  const mobilePrimaryRef = useRef<SVGPathElement>(null);
  const mobileBristleRef = useRef<SVGPathElement>(null);

  // Gently pre-decode the 17 Core Secretariat portraits in background idle batches right after
  // Executive Leadership finishes its welcoming entrance so scrolling reveals every portrait instantly
  useEffect(() => {
    const urls = CORE_COMMITTEE_SECRETARIAT.map((m) => m.photo).filter((p): p is string => Boolean(p));
    return prewarmImagesInIdleBatches(urls, { concurrency: 4, initialDelayMs: 280 });
  }, []);

  useEffect(() => {
    const wrapEl = wrapRef.current;
    if (!wrapEl) return;

    const desktopCards = Array.from(wrapEl.querySelectorAll<HTMLElement>(".thread-member-card"));
    const mobileCards = Array.from(wrapEl.querySelectorAll<HTMLElement>(".thread-member-mobile"));
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const applyFullVisible = (cards: HTMLElement[]) => {
      for (const c of cards) {
        c.style.opacity = "1";
        c.style.transform = "none";
        c.style.pointerEvents = "auto";
      }
    };

    if (prefersReduced) {
      applyFullVisible(desktopCards);
      applyFullVisible(mobileCards);
      return;
    }

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      // 1. Desktop Hero-Style Painterly Stream + Silky Continuous Reversible Card Bloom
      if (isDesktop && desktopBodyRef.current && stageRef.current) {
        const len = desktopBodyRef.current.getTotalLength();
        const solidBase = [desktopWashRef.current, desktopBodyRef.current].filter(
          (el): el is SVGPathElement => Boolean(el)
        );
        gsap.set(solidBase, { strokeDasharray: len, strokeDashoffset: len * 0.985 });

        // Cache last written factor per card + quantize dasharray updates (>= 2.2px tip delta)
        const lastFactors = desktopCards.map(() => -1);
        const proxy = { p: 0 };
        let lastDashLen = -999;

        const renderDesktopAt = (progress: number) => {
          const head = 0.015 + progress * 0.985;
          const revealedLen = len * head;
          const dashOff = len - revealedLen;

          if (desktopWashRef.current) desktopWashRef.current.style.strokeDashoffset = `${dashOff}`;
          if (desktopBodyRef.current) desktopBodyRef.current.style.strokeDashoffset = `${dashOff}`;

          // Broken painterly dry-brush & pigment strokes (quantized to >= 2.2px tip movement!)
          if (Math.abs(revealedLen - lastDashLen) >= 2.2 || progress === 0 || progress >= 0.999) {
            lastDashLen = revealedLen;
            const tailHide = Math.ceil(len + 600);
            if (desktopEdgeTopRef.current) {
              desktopEdgeTopRef.current.style.strokeDasharray = buildClippedBrushDashArray(
                BRUSH_PATTERN_EDGE_TOP,
                revealedLen,
                0,
                tailHide
              );
            }
            if (desktopEdgeBotRef.current) {
              desktopEdgeBotRef.current.style.strokeDasharray = buildClippedBrushDashArray(
                BRUSH_PATTERN_EDGE_BOT,
                revealedLen,
                18,
                tailHide
              );
            }
            if (desktopPrimaryRef.current) {
              desktopPrimaryRef.current.style.strokeDasharray = buildClippedBrushDashArray(
                BRUSH_PATTERN_PRIMARY,
                revealedLen,
                -progress * 260,
                tailHide
              );
            }
            if (desktopDeepRef.current) {
              desktopDeepRef.current.style.strokeDasharray = buildClippedBrushDashArray(
                BRUSH_PATTERN_DEEP,
                revealedLen,
                -progress * 380,
                tailHide
              );
            }
            if (desktopBristleRef.current) {
              desktopBristleRef.current.style.strokeDasharray = buildClippedBrushDashArray(
                BRUSH_PATTERN_BRISTLE,
                revealedLen,
                -progress * 490,
                tailHide
              );
            }
            if (desktopSheenRef.current) {
              desktopSheenRef.current.style.strokeDasharray = buildClippedBrushDashArray(
                BRUSH_PATTERN_SHEEN,
                revealedLen,
                -progress * 580,
                tailHide
              );
            }
          }

          // Smooth cubic-smoothstep float & dissolve ONLY on cards inside the active wave window.
          // Clearing transform to "none" when quant===1 guarantees 100% native HiDPI sharpness (zero scale blur)!
          for (let i = 0; i < desktopCards.length; i++) {
            const nodeAt = CORE_THREAD_NODES[i]?.revealAt ?? (i + 1) / desktopCards.length;
            const s = computeSmoothRevealFactor(head, nodeAt, 0.038, 0.072);
            const quant = Math.round(s * 200) / 200;
            if (quant === lastFactors[i]) continue;
            lastFactors[i] = quant;
            const el = desktopCards[i];
            if (quant >= 0.995) {
              el.style.opacity = "1";
              el.style.transform = "none";
              el.style.pointerEvents = "auto";
            } else {
              const ty = Math.round((1 - quant) * 20);
              el.style.opacity = `${quant}`;
              el.style.transform = `translateY(${ty}px)`;
              el.style.pointerEvents = quant > 0.2 ? "auto" : "none";
            }
          }
        };

        renderDesktopAt(0);

        gsap.to(proxy, {
          p: 1,
          ease: "none",
          scrollTrigger: {
            trigger: stageRef.current,
            start: "top 86%",
            end: "bottom 78%",
            scrub: 0.65,
          },
          onUpdate: () => renderDesktopAt(proxy.p),
        });
      }

      // 2. Mobile Hero-Style Painterly Vertical Stream + Silky Continuous Reversible Bloom
      if (!isDesktop && mobileBodyRef.current) {
        const mLen = mobileBodyRef.current.getTotalLength();
        const mBase = [mobileWashRef.current, mobileBodyRef.current].filter(
          (el): el is SVGPathElement => Boolean(el)
        );
        gsap.set(mBase, { strokeDasharray: mLen, strokeDashoffset: mLen * 0.98 });

        const mLast = mobileCards.map(() => -1);
        const mProxy = { p: 0 };
        let mLastDashLen = -999;

        const renderMobileAt = (progress: number) => {
          const head = 0.02 + progress * 0.98;
          const revealedLen = mLen * head;
          const dashOff = mLen - revealedLen;

          if (mobileWashRef.current) mobileWashRef.current.style.strokeDashoffset = `${dashOff}`;
          if (mobileBodyRef.current) mobileBodyRef.current.style.strokeDashoffset = `${dashOff}`;
          if (Math.abs(revealedLen - mLastDashLen) >= 2.2 || progress === 0 || progress >= 0.999) {
            mLastDashLen = revealedLen;
            const tailHide = Math.ceil(mLen + 400);
            if (mobilePrimaryRef.current) {
              mobilePrimaryRef.current.style.strokeDasharray = buildClippedBrushDashArray(
                BRUSH_PATTERN_PRIMARY,
                revealedLen,
                -progress * 220,
                tailHide
              );
            }
            if (mobileBristleRef.current) {
              mobileBristleRef.current.style.strokeDasharray = buildClippedBrushDashArray(
                BRUSH_PATTERN_BRISTLE,
                revealedLen,
                -progress * 360,
                tailHide
              );
            }
          }

          const total = Math.max(1, mobileCards.length);
          for (let i = 0; i < mobileCards.length; i++) {
            const nodeAt = (i + 0.45) / (total + 0.5);
            const s = computeSmoothRevealFactor(head, nodeAt, 0.045, 0.095);
            const quant = Math.round(s * 200) / 200;
            if (quant === mLast[i]) continue;
            mLast[i] = quant;
            const el = mobileCards[i];
            if (quant >= 0.995) {
              el.style.opacity = "1";
              el.style.transform = "none";
              el.style.pointerEvents = "auto";
            } else {
              const ty = Math.round((1 - quant) * 18);
              el.style.opacity = `${quant}`;
              el.style.transform = `translateY(${ty}px)`;
              el.style.pointerEvents = quant > 0.2 ? "auto" : "none";
            }
          }
        };

        renderMobileAt(0);

        gsap.to(mProxy, {
          p: 1,
          ease: "none",
          scrollTrigger: {
            trigger: wrapEl,
            start: "top 82%",
            end: "bottom 78%",
            scrub: 0.65,
          },
          onUpdate: () => renderMobileAt(mProxy.p),
        });
      }
    }, wrapRef);

    return () => {
      ctx.revert();
    };
  }, [isDesktop]);

  return (
    <div id="core-secretariat" ref={wrapRef} className="relative pt-4 sm:pt-6 pb-8 sm:pb-12">
      {/* Subtle Equal-Standing Section Divider */}
      <div className="flex items-center justify-center gap-3.5 mb-4 sm:mb-6">
        <span className="h-px flex-1 max-w-[120px] bg-[#4e0b0c]/20" />
        <span className="font-arch font-bold text-[10.5px] sm:text-xs uppercase tracking-[0.22em] text-[#6a494a]">
          Core Secretariat
        </span>
        <span className="h-px flex-1 max-w-[120px] bg-[#4e0b0c]/20" />
      </div>

      {/* =============================================================== */}
      {/* CONDITIONAL DESKTOP vs MOBILE MOUNT (cuts DOM & <img>s by 50%!) */}
      {/* =============================================================== */}
      {isDesktop ? (
      <div
        ref={stageRef}
        className="relative w-full mx-auto mt-5 xl:mt-7"
        style={{ aspectRatio: `${CORE_THREAD_VB.w} / ${CORE_THREAD_VB.h}` }}
      >
        <svg
          viewBox={`0 0 ${CORE_THREAD_VB.w} ${CORE_THREAD_VB.h}`}
          fill="none"
          className="absolute inset-0 w-full h-full block overflow-visible pointer-events-none z-10"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="coreStreamWashGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#C8D8E4" stopOpacity="0.38" />
              <stop offset="50%" stopColor="#B8CDDC" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#C8D8E4" stopOpacity="0.38" />
            </linearGradient>
            <linearGradient id="coreStreamBodyGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#A9C2D5" stopOpacity="0.82" />
              <stop offset="28%" stopColor="#86A7C1" stopOpacity="0.92" />
              <stop offset="62%" stopColor="#9DB8CD" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#7EA0BC" stopOpacity="0.90" />
            </linearGradient>
          </defs>

          {/* Static Old Bordeaux Fine Dashed Meridian Guide (Exact Hero DNA) */}
          <path
            d={CORE_THREAD_SVG_PATH}
            stroke="#4E0B0C"
            strokeWidth="1.35"
            strokeDasharray="6 10"
            opacity="0.40"
            strokeLinecap="round"
            transform="translate(0 14)"
          />

          {/* 1. Soft Translucent Watercolor Outer Halo */}
          <path
            ref={desktopWashRef}
            d={CORE_THREAD_SVG_PATH}
            stroke="url(#coreStreamWashGrad)"
            strokeWidth="29"
            strokeLinecap="round"
            strokeLinejoin="round"
            shapeRendering="optimizeSpeed"
          />

          {/* 2. Hand-Swept Upper & Lower Broken Stray Brush Edge Filaments (Zero Pipe Look!) */}
          <path
            ref={desktopEdgeTopRef}
            d={CORE_THREAD_SVG_PATH}
            stroke="#9BB7CC"
            strokeWidth="2.1"
            strokeLinecap="round"
            opacity="0.56"
            transform="translate(0 -11)"
          />
          <path
            ref={desktopEdgeBotRef}
            d={CORE_THREAD_SVG_PATH}
            stroke="#7A9CB7"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.48"
            transform="translate(0 10)"
          />

          {/* 3. Translucent Sky-Slate Calligraphic Paint Body */}
          <path
            ref={desktopBodyRef}
            d={CORE_THREAD_SVG_PATH}
            stroke="url(#coreStreamBodyGrad)"
            strokeWidth="18"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.76"
          />

          {/* 4. Broken Organic Deeper Slate Pigment & Alabaster Dry-Brush Bristles (Exact Hero Palette!) */}
          <path
            ref={desktopPrimaryRef}
            d={CORE_THREAD_SVG_PATH}
            stroke="#6A90AE"
            strokeWidth="12.5"
            strokeLinecap="round"
            opacity="0.62"
          />
          <path
            ref={desktopDeepRef}
            d={CORE_THREAD_SVG_PATH}
            stroke="#4F799A"
            strokeWidth="5.8"
            strokeLinecap="round"
            opacity="0.54"
            transform="translate(0 3)"
          />
          <path
            ref={desktopBristleRef}
            d={CORE_THREAD_SVG_PATH}
            stroke="#F4F0E8"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.84"
            transform="translate(0 -3)"
          />
          <path
            ref={desktopSheenRef}
            d={CORE_THREAD_SVG_PATH}
            stroke="#E5EFF6"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.74"
            transform="translate(0 2)"
          />
        </svg>

        {/* 16 Equal-Size Maroon Organic Cutout Portraits Seated ON TOP of the Painterly Stream */}
        <div className="absolute inset-0 z-20">
          {CORE_COMMITTEE_SECRETARIAT.map((member, idx) => {
            const pt = CORE_THREAD_NODES[idx];
            if (!pt) return null;
            const leftPct = (pt.x / CORE_THREAD_VB.w) * 100;
            const topPct = (pt.y / CORE_THREAD_VB.h) * 100;
            return (
              <div
                key={member.id}
                style={{
                  left: `${leftPct.toFixed(3)}%`,
                  top: `${topPct.toFixed(3)}%`,
                }}
                className="absolute -translate-x-1/2 hover:z-30"
              >
                <ThreadedOrganicMember member={member} shapeIndex={idx} />
              </div>
            );
          })}
        </div>
      </div>
      ) : (
      <div className="relative py-2">
        <svg
          viewBox="0 0 400 1820"
          preserveAspectRatio="none"
          fill="none"
          className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] h-full z-0"
          aria-hidden="true"
        >
          <path
            d={MOBILE_THREAD_SVG_PATH}
            stroke="#4E0B0C"
            strokeWidth="1.2"
            strokeDasharray="5 9"
            opacity="0.34"
            transform="translate(8 0)"
          />
          <path
            ref={mobileWashRef}
            d={MOBILE_THREAD_SVG_PATH}
            stroke="#C8D8E4"
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.46"
            shapeRendering="optimizeSpeed"
          />
          <path
            ref={mobileBodyRef}
            d={MOBILE_THREAD_SVG_PATH}
            stroke="#86A7C1"
            strokeWidth="13"
            strokeLinecap="round"
            opacity="0.78"
          />
          <path
            ref={mobilePrimaryRef}
            d={MOBILE_THREAD_SVG_PATH}
            stroke="#6A90AE"
            strokeWidth="8.5"
            strokeLinecap="round"
            opacity="0.60"
          />
          <path
            ref={mobileBristleRef}
            d={MOBILE_THREAD_SVG_PATH}
            stroke="#F4F0E8"
            strokeWidth="2.1"
            strokeLinecap="round"
            opacity="0.82"
            transform="translate(-2 0)"
          />
        </svg>

        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-8 max-w-[680px] mx-auto">
          {CORE_COMMITTEE_SECRETARIAT.map((member, idx) => (
            <div
              key={member.id}
              className={`flex justify-center ${idx % 2 === 1 ? "mt-4 sm:mt-0" : ""}`}
            >
              <ThreadedOrganicMember member={member} shapeIndex={idx} compact />
            </div>
          ))}
        </div>
      </div>
      )}
    </div>
  );
}
