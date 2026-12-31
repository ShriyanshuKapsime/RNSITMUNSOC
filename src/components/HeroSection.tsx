import { useEffect, useRef } from "react";
import { CINEMA_EASE, getGsap } from "../lib/gsapSetup";
import { MunsocCrestWordmark } from "./DiplomaticArt";
import { HeroAssemblyBloom } from "./HeroAssemblyBloom";

const WORD_RNS = "RNS".split("");
const WORD_MUN = "MUN".split("");
const LINE_TWO = "SOCIETY".split("");

/**
 * Awwwards-Grade Minimal Kinetic Hero:
 * - Zero CTAs, zero subtitle clutter, zero SaaS paragraphs — ONLY "RNS MUN SOCIETY"
 * - Unique sculptural Roman-inscribed Forum display font with character-by-character SplitText reveal
 * - Living, constantly moving 5-layer animated vector Diplomatic Assembly & UN Laurel Bloom
 * - Giant animated architectural MUNSOC background watermark (like Image 3)
 * - Continuous scroll-drawn central treaty ribbon weaving directly from the bloom heart into Mission
 */
export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const watermarkOneRef = useRef<HTMLDivElement>(null);
  const watermarkTwoRef = useRef<HTMLDivElement>(null);
  const bloomWrapRef = useRef<HTMLDivElement>(null);
  const beatTwoRef = useRef<HTMLDivElement>(null);
  const stemPathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sectionEl = sectionRef.current;
    const { gsap } = getGsap();

    if (prefersReduced) {
      if (sectionEl) sectionEl.dataset.heroState = "ready";
      return;
    }

    let cancelled = false;
    let entranceStarted = false;
    let raf1 = 0;
    let raf2 = 0;

    // Trigger pure GPU-composited CSS entrance ONLY after Forum font is ready AND two paint frames
    // have uploaded the initial Hero SVG layers (completely eliminates cold-refresh frame freeze!)
    const startCompositorEntrance = () => {
      if (cancelled || entranceStarted) return;
      entranceStarted = true;
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          if (cancelled || !sectionEl) return;
          sectionEl.dataset.heroState = "enter";
        });
      });
    };

    const fontTimeout = window.setTimeout(startCompositorEntrance, 160);
    if (typeof document !== "undefined" && document.fonts?.load) {
      if (document.fonts.check('400 1em "Forum"')) {
        window.clearTimeout(fontTimeout);
        startCompositorEntrance();
      } else {
        document.fonts
          .load('400 1em "Forum"')
          .then(() => {
            window.clearTimeout(fontTimeout);
            startCompositorEntrance();
          })
          .catch(() => {
            window.clearTimeout(fontTimeout);
            startCompositorEntrance();
          });
      }
    } else {
      window.clearTimeout(fontTimeout);
      startCompositorEntrance();
    }

    const ctx = gsap.context(() => {
      // Scroll-scrubbed background watermark opposing horizontal parallax
      if (watermarkOneRef.current) {
        gsap.to(watermarkOneRef.current, {
          xPercent: -9,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }

      if (watermarkTwoRef.current) {
        gsap.to(watermarkTwoRef.current, {
          xPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }

      // Authentic Ahadi upward parallax on the living centerpiece as Beat 2 enters
      if (bloomWrapRef.current && beatTwoRef.current) {
        gsap.to(bloomWrapRef.current, {
          yPercent: -15,
          ease: "none",
          scrollTrigger: {
            trigger: beatTwoRef.current,
            start: "top bottom",
            end: "center center",
            scrub: 0.35,
          },
        });
      }

      // Beat 2 monumental SplitText reveal
      gsap.from(".hero-beat2 .split-line-inner", {
        yPercent: 112,
        opacity: 0,
        duration: 1.1,
        stagger: 0.12,
        ease: CINEMA_EASE,
        clearProps: "transform",
        scrollTrigger: {
          trigger: beatTwoRef.current,
          start: "top 82%",
          once: true,
        },
      });

      // Continuous sinuous ribbon drawing downward from the bloom into the Mission card
      if (stemPathRef.current && beatTwoRef.current) {
        const len = stemPathRef.current.getTotalLength();
        gsap.set(stemPathRef.current, {
          strokeDasharray: len,
          strokeDashoffset: len,
        });
        gsap.to(stemPathRef.current, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: beatTwoRef.current,
            start: "top 86%",
            end: "bottom 58%",
            scrub: 0.3,
          },
        });
      }
    }, sectionRef);

    const io =
      typeof IntersectionObserver !== "undefined" && sectionEl
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries[0]?.isIntersecting ?? true;
              sectionEl.dataset.animPaused = visible ? "false" : "true";
            },
            { rootMargin: "200px 0px" }
          )
        : null;
    if (io && sectionEl) io.observe(sectionEl);

    return () => {
      cancelled = true;
      window.clearTimeout(fontTimeout);
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      io?.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      data-nav-theme="alabaster"
      data-anim-paused="false"
      data-hero-state="pending"
      className="anim-pause-scope relative bg-[#f1ede4] text-[#4e0b0c] overflow-x-clip"
    >
      {/* ================================================================= */}
      {/* SCREEN 1 — Monumental "RNS MUN SOCIETY" + Living Animated Bloom   */}
      {/* ================================================================= */}
      <div className="relative min-h-[82svh] sm:min-h-[100svh] flex flex-col justify-between gap-6 sm:gap-0 pt-20 sm:pt-28 pb-0 overflow-hidden">
        {/* Giant Living Architectural Background Watermark (Exact Image 3 depth!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 top-[30%] sm:top-[22%] z-0 opacity-[0.34] overflow-hidden"
        >
          <div ref={watermarkOneRef} className="w-[132%] -ml-[12%] sm:w-[122%] sm:-ml-[6%] will-change-transform">
            <div className="animate-bg-drift">
              <MunsocCrestWordmark
                fill="#d4c8b2"
                cutFill="#f1ede4"
                accentFill="#c8d5de"
                accentSecondary="#c8d5de"
                showSubline={false}
              />
            </div>
          </div>
        </div>

        {/* Top-Left Minimal Monumental Title — "RNS" & "SOCIETY" in Bordeaux, "MUN" in Sky-Slate Blue */}
        <div className="relative z-10 max-w-[1380px] 2xl:max-w-[1520px] w-full mx-auto px-4 sm:px-10">
          <h1
            aria-label="RNS MUN Society"
            className="font-hero font-normal uppercase text-[clamp(2.65rem,11.5vw,3.8rem)] sm:text-[clamp(3.3rem,8.4vw,7.8rem)] 2xl:text-[clamp(6.8rem,7.2vw,8.6rem)] leading-[0.88] tracking-[0.045em] select-none"
          >
            <span className="block">
              <span className="text-[#4e0b0c]">
                {WORD_RNS.map((char, i) => (
                  <span key={`rns-${i}`} className="hero-char-mask">
                    <span
                      className="hero-char-inner"
                      style={{ ["--char-delay" as string]: `${i * 28}ms` }}
                    >
                      {char}
                    </span>
                  </span>
                ))}
              </span>
              <span className="hero-char-mask">
                <span className="hero-char-inner">{"\u00A0"}</span>
              </span>
              <span className="text-[#5f839e]">
                {WORD_MUN.map((char, i) => (
                  <span key={`mun-${i}`} className="hero-char-mask">
                    <span
                      className="hero-char-inner"
                      style={{ ["--char-delay" as string]: `${(i + 4) * 28}ms` }}
                    >
                      {char}
                    </span>
                  </span>
                ))}
              </span>
            </span>
            <span className="block text-[#4e0b0c]">
              {LINE_TWO.map((char, i) => (
                <span key={`l2-${i}`} className="hero-char-mask">
                  <span
                    className="hero-char-inner"
                    style={{ ["--char-delay" as string]: `${(i + 7) * 28}ms` }}
                  >
                    {char}
                  </span>
                </span>
              ))}
            </span>
          </h1>
        </div>

        {/* Full-Bleed Living UN General Assembly with Infinite Sky-Slate Ribbon & 7 Waving Flags */}
        <div
          ref={bloomWrapRef}
          className="relative z-10 w-full flex justify-center mt-auto -mb-1 sm:-mb-2 will-change-transform"
        >
          <div className="hero-bloom-entrance w-full flex justify-center will-change-transform">
            <HeroAssemblyBloom />
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* SCREEN 2 — Animated Background Watermark + Continuous Ribbon Beat */}
      {/* (Direct homage to Image 3's background blocks + central stem!)    */}
      {/* ================================================================= */}
      <div
        ref={beatTwoRef}
        className="relative z-10 py-14 sm:py-28 px-4 sm:px-10 overflow-hidden"
      >
        {/* Second Giant Living Architectural Background Watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-0 opacity-[0.36] overflow-hidden"
        >
          <div ref={watermarkTwoRef} className="w-[134%] -ml-[17%] sm:w-[124%] sm:-ml-[12%] will-change-transform">
            <div className="animate-bg-drift-rev">
              <MunsocCrestWordmark
                fill="#d4c8b2"
                cutFill="#f1ede4"
                accentFill="#c8d5de"
                accentSecondary="#c8d5de"
                showSubline={false}
              />
            </div>
          </div>
        </div>

        {/* Continuous Scroll-Drawn Sinuous Ribbon Connecting Directly Into Mission Card */}
        <svg
          viewBox="0 0 120 440"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none select-none absolute left-1/2 -translate-x-1/2 -top-8 h-[calc(100%+44px)] w-[72px] sm:w-[120px] z-20"
        >
          <path
            ref={stemPathRef}
            d="M60 0 C54 78, 22 126, 58 202 C94 278, 76 346, 54 440"
            stroke="#D4C8B2"
            strokeWidth="22"
            strokeLinecap="round"
          />
        </svg>

        {/* Right-Aligned Monumental Forum Display Manifesto */}
        <div className="relative z-10 max-w-[1360px] 2xl:max-w-[1520px] mx-auto flex justify-end text-right">
          <div className="inline-flex items-end gap-1 sm:gap-3">
            <p className="hero-beat2 font-hero font-normal uppercase text-[clamp(1.95rem,8.8vw,3rem)] sm:text-[clamp(2.4rem,7vw,6.4rem)] leading-[0.92] tracking-[0.04em] text-[#4e0b0c]">
              <span className="split-line-mask">
                <span className="split-line-inner">EMPOWERED</span>
              </span>
              <span className="split-line-mask">
                <span className="split-line-inner">THROUGH OUR</span>
              </span>
              <span className="split-line-mask">
                <span className="split-line-inner text-[#6a494a]">DIPLOMACY</span>
              </span>
            </p>
            <span
              aria-hidden="true"
              className="font-serif italic text-[clamp(2.9rem,12vw,4.5rem)] sm:text-[clamp(3.6rem,9.5vw,8.4rem)] leading-[0.76] text-[#4e0b0c]"
            >
              !
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
