import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Eye, X } from "lucide-react";
import { GALLERY_PLATES, type GalleryPlate } from "../data/societyData";
import { CINEMA_EASE, SCRUB_WEIGHT, getGsap, pauseSmoothScroll } from "../lib/gsapSetup";
import { wrapIndex } from "../utils/deckLogic";
import { stepInertialScalar } from "../utils/springPhysics";
import { MorningMistHorizonSvg } from "./DiplomaticArt";
import { SafeImage } from "./SafeImage";

const SPOTLIGHT_PLATES = GALLERY_PLATES.slice(0, 12);
const STRIP_TOP = GALLERY_PLATES.slice(0, 12);
const STRIP_BOTTOM = GALLERY_PLATES.slice(12, 24);
const RING_COLORS = ["#4e0b0c", "#6a494a", "#c8d5de", "#d4c8b2"];

interface GallerySectionProps {
  /** Enable theatrical multi-arch curtain rise when following Velvet Mauve Events on Home */
  withCurtainRise?: boolean;
}

export function GallerySection({ withCurtainRise = false }: GallerySectionProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const waveWrapRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const filmstripWrapRef = useRef<HTMLDivElement>(null);
  const topRowRef = useRef<HTMLDivElement>(null);
  const bottomRowRef = useRef<HTMLDivElement>(null);

  const [spotIdx, setSpotIdx] = useState(0);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      // Retained soothing sunlit Morning-Mist Horizon Wave floating gently over Events
      if (withCurtainRise && waveWrapRef.current) {
        gsap.fromTo(
          waveWrapRef.current,
          { scaleY: 0.25 },
          {
            scaleY: 1,
            ease: "sine.inOut",
            scrollTrigger: {
              trigger: waveWrapRef.current,
              start: "top bottom",
              end: "bottom 55%",
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (topRowRef.current) {
        gsap.fromTo(
          topRowRef.current,
          { xPercent: 0 },
          {
            xPercent: -16,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: SCRUB_WEIGHT,
            },
          }
        );
      }

      if (bottomRowRef.current) {
        gsap.fromTo(
          bottomRowRef.current,
          { xPercent: -14 },
          {
            xPercent: 2,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: SCRUB_WEIGHT,
            },
          }
        );
      }

      gsap.from(".gallery-circle-stage", {
        y: 36,
        opacity: 0,
        duration: 1.05,
        ease: CINEMA_EASE,
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });
    }, wrapRef);

    // Demand-driven inertial scroll-velocity skew: runs ONLY while Gallery is visible & scrolling!
    let rafId = 0;
    let isVisible = false;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let skew = 0;

    const tickStripInertia = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      const targetSkew = Math.max(-2.6, Math.min(2.6, dy * 0.055));
      skew = stepInertialScalar(skew, targetSkew, dt, 9);

      if (filmstripWrapRef.current) {
        filmstripWrapRef.current.style.transform =
          Math.abs(skew) > 0.02 ? `skewX(${skew.toFixed(2)}deg)` : "";
      }

      if (isVisible && (Math.abs(skew) > 0.02 || Math.abs(dy) > 0.1)) {
        rafId = window.requestAnimationFrame(tickStripInertia);
      } else {
        rafId = 0;
      }
    };

    const wakeInertia = () => {
      if (isVisible && rafId === 0) {
        lastT = performance.now();
        rafId = window.requestAnimationFrame(tickStripInertia);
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
  }, [withCurtainRise]);

  useEffect(() => {
    const anyModal = lightboxIdx !== null || archiveOpen;
    pauseSmoothScroll(anyModal);
    if (!anyModal) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxIdx !== null) setLightboxIdx(null);
        else setArchiveOpen(false);
      } else if (lightboxIdx !== null && e.key === "ArrowRight") {
        setLightboxIdx((prev) => (prev === null ? null : wrapIndex(prev + 1, GALLERY_PLATES.length)));
      } else if (lightboxIdx !== null && e.key === "ArrowLeft") {
        setLightboxIdx((prev) => (prev === null ? null : wrapIndex(prev - 1, GALLERY_PLATES.length)));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, archiveOpen]);

  const openPlate = (plate: GalleryPlate) => {
    const idx = GALLERY_PLATES.findIndex((p) => p.id === plate.id);
    if (idx >= 0) setLightboxIdx(idx);
  };

  const primaryPlate = SPOTLIGHT_PLATES[spotIdx];
  const nextPlate = SPOTLIGHT_PLATES[wrapIndex(spotIdx + 1, SPOTLIGHT_PLATES.length)];
  const thirdPlate = SPOTLIGHT_PLATES[wrapIndex(spotIdx + 2, SPOTLIGHT_PLATES.length)];

  return (
    <div
      id="gallery"
      ref={wrapRef}
      className={`relative z-40 overflow-x-clip ${
        withCurtainRise ? "gallery-curtain-overlap" : "bg-[#f1ede4]"
      }`}
    >
      {/* Retained Soothing Sunlit Morning-Mist Horizon Wave welcoming the reader into Gallery */}
      {withCurtainRise && (
        <div
          id="gallery-wave-spacer"
          ref={waveWrapRef}
          style={{ transformOrigin: "bottom center" }}
          className="relative z-20 w-full h-[clamp(48px,10vw,76px)] lg:h-[clamp(76px,7.5vw,120px)] -mb-px pointer-events-none will-change-transform"
        >
          <MorningMistHorizonSvg veilColor="#C8D5DE" fillColor="#F1EDE4" />
        </div>
      )}

      <section
        id="gallery-body"
        ref={sectionRef}
        data-nav-theme="alabaster"
        className="relative z-20 bg-[#f1ede4] text-[#2a1415] pt-12 sm:pt-20 lg:pt-24 pb-12 sm:pb-24 overflow-x-clip"
      >
        <div>
        {/* Top Circular Portrait Spotlight Carousel */}
        <div className="gallery-circle-stage max-w-[1360px] 2xl:max-w-[1480px] mx-auto px-4 sm:px-10 mb-12 sm:mb-18">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-12">
            <div>
              <span className="inline-block -rotate-1 bg-[#c8d5de] text-[#4e0b0c] font-serif italic font-semibold text-xl px-4 py-0.5 rounded-[3px] mb-3">
                Photographic Gallery
              </span>
              <h2 className="font-display font-bold text-[clamp(2.3rem,4.4vw,3.8rem)] leading-[1.0] text-[#4e0b0c]">
                Inside the{" "}
                <span className="font-serif italic font-semibold text-[#6a494a]">chambers</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setArchiveOpen(true)}
              className="editorial-link self-start md:self-auto font-arch font-bold text-sm uppercase tracking-[0.14em] text-[#4e0b0c] hover:text-[#6a494a] cursor-pointer py-1"
            >
              Open full gallery →
            </button>
          </div>

          {/* 3-Circular Frame Spotlight Row (zero numeric photo counts) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col items-center lg:items-start gap-5">
              <button
                type="button"
                onClick={() => openPlate(primaryPlate)}
                aria-label={`Inspect photograph: ${primaryPlate.imageAlt}`}
                className="group relative w-[232px] h-[232px] min-[400px]:w-[270px] min-[400px]:h-[270px] sm:w-[335px] sm:h-[335px] rounded-full p-2 cursor-pointer transition-transform duration-500 hover:scale-[1.02]"
                style={{ border: `1.5px solid ${RING_COLORS[spotIdx % RING_COLORS.length]}` }}
              >
                <div className="w-full h-full rounded-full overflow-hidden bg-[#d4c8b2]">
                  <SafeImage
                    src={primaryPlate.image}
                    alt={primaryPlate.imageAlt}
                    loading="eager"
                    className="w-full h-full object-cover object-center transition-transform duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-108"
                  />
                </div>
              </button>

              <div className="w-full max-w-[335px] flex items-center justify-between gap-4">
                <div>
                  <p className="font-display font-bold text-2xl text-[#4e0b0c] leading-tight">
                    {primaryPlate.eventTag}
                  </p>
                  <p className="font-body text-sm text-[#5d4546] mt-1 line-clamp-1">
                    {primaryPlate.imageAlt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openPlate(primaryPlate)}
                  aria-label="Open photograph in lightbox"
                  className="w-11 h-11 shrink-0 rounded-full bg-[#4e0b0c] text-[#f1ede4] hover:bg-[#6a494a] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Eye size={17} strokeWidth={1.8} />
                </button>
              </div>
            </div>

            {/* Center Arrows Column */}
            <div className="lg:col-span-2 flex lg:flex-col items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setSpotIdx((p) => wrapIndex(p - 1, SPOTLIGHT_PLATES.length))}
                aria-label="Previous spotlight photograph"
                className="w-12 h-12 rounded-full bg-[#4e0b0c] text-[#f1ede4] hover:bg-[#6a494a] inline-flex items-center justify-center transition-all duration-350 cursor-pointer shadow-md hover:scale-106"
              >
                <ArrowLeft size={17} strokeWidth={1.8} />
              </button>
              <button
                type="button"
                onClick={() => setSpotIdx((p) => wrapIndex(p + 1, SPOTLIGHT_PLATES.length))}
                aria-label="Next spotlight photograph"
                className="w-12 h-12 rounded-full bg-[#4e0b0c] text-[#f1ede4] hover:bg-[#6a494a] inline-flex items-center justify-center transition-all duration-350 cursor-pointer shadow-md hover:scale-106"
              >
                <ArrowRight size={17} strokeWidth={1.8} />
              </button>
            </div>

            {/* Right Preview Circles */}
            <div className="lg:col-span-5 hidden sm:flex items-center gap-6 overflow-hidden">
              {[nextPlate, thirdPlate].map((plate, offset) => (
                <button
                  key={plate.id}
                  type="button"
                  onClick={() =>
                    setSpotIdx((p) => wrapIndex(p + offset + 1, SPOTLIGHT_PLATES.length))
                  }
                  aria-label={`Focus photograph: ${plate.imageAlt}`}
                  className="group relative shrink-0 w-[225px] h-[225px] xl:w-[255px] xl:h-[255px] rounded-full p-1.5 border border-[#4e0b0c]/16 cursor-pointer opacity-80 hover:opacity-100 transition-all duration-500"
                >
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#d4c8b2]">
                    <SafeImage
                      src={plate.image}
                      alt={plate.imageAlt}
                      className="w-full h-full object-cover object-center transition-transform duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-108"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dual Opposite-Scroll Parallax Filmstrip with subtle scroll-velocity inertia */}
        <div ref={filmstripWrapRef} className="flex flex-col gap-3 sm:gap-4 overflow-x-clip will-change-transform">
          <div ref={topRowRef} className="flex gap-3 sm:gap-4 px-4 sm:px-5 will-change-transform">
            {STRIP_TOP.map((plate) => (
              <button
                key={plate.id}
                type="button"
                onClick={() => openPlate(plate)}
                aria-label={`Open photograph: ${plate.imageAlt}`}
                className="group relative shrink-0 w-[205px] min-[400px]:w-[235px] sm:w-[320px] aspect-[16/10] overflow-hidden rounded-[14px] sm:rounded-[16px] bg-[#d4c8b2] cursor-pointer"
              >
                <SafeImage
                  src={plate.image}
                  alt={plate.imageAlt}
                  className="w-full h-full object-cover object-center transition-transform duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-107"
                />
              </button>
            ))}
          </div>

          <div ref={bottomRowRef} className="flex gap-3 sm:gap-4 px-4 sm:px-5 will-change-transform">
            {STRIP_BOTTOM.map((plate) => (
              <button
                key={plate.id}
                type="button"
                onClick={() => openPlate(plate)}
                aria-label={`Open photograph: ${plate.imageAlt}`}
                className="group relative shrink-0 w-[205px] min-[400px]:w-[235px] sm:w-[320px] aspect-[16/10] overflow-hidden rounded-[14px] sm:rounded-[16px] bg-[#d4c8b2] cursor-pointer"
              >
                <SafeImage
                  src={plate.image}
                  alt={plate.imageAlt}
                  className="w-full h-full object-cover object-center transition-transform duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-107"
                />
              </button>
            ))}
          </div>
        </div>

        </div>
      </section>

      {/* Full Photographic Archive Modal — Portaled to document.body so it ALWAYS opens cleanly full-screen! */}
      {archiveOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Photographic Archive"
            data-lenis-prevent
            className="animate-modal-backdrop fixed inset-0 z-[95] bg-[#360708]/84 backdrop-blur-[4px] flex items-center justify-center p-3 sm:p-6"
            onClick={() => setArchiveOpen(false)}
          >
            <div
              className="animate-modal-sheet bg-[#f1ede4] text-[#2a1415] max-w-6xl w-full h-[90vh] flex flex-col rounded-[24px] shadow-2xl border border-[#4e0b0c]/18 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="shrink-0 flex items-center justify-between gap-4 px-6 sm:px-8 py-5 border-b border-[#4e0b0c]/14 bg-[#f1ede4]">
                <div>
                  <span className="font-serif italic font-semibold text-lg text-[#6a494a]">
                    Society Gallery
                  </span>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#4e0b0c] leading-tight">
                    Photographic Archive
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close photographic archive"
                  onClick={() => setArchiveOpen(false)}
                  className="w-10 h-10 rounded-full border border-[#4e0b0c]/22 inline-flex items-center justify-center hover:bg-[#4e0b0c] hover:text-[#f1ede4] transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 sm:p-7">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {GALLERY_PLATES.map((plate, idx) => (
                    <button
                      key={plate.id}
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      className="group relative aspect-[16/10] overflow-hidden rounded-xl bg-[#d4c8b2] cursor-pointer shadow-sm"
                    >
                      <SafeImage
                        src={plate.image}
                        alt={plate.imageAlt}
                        className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Lightbox — Portaled to document.body for crisp full-screen presentation */}
      {lightboxIdx !== null &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Photograph viewer"
            data-lenis-prevent
            className="animate-modal-backdrop fixed inset-0 z-[100] bg-[#360708]/94 backdrop-blur-[4px] flex items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxIdx(null)}
          >
            <div
              className="animate-modal-sheet relative max-w-5xl w-full flex flex-col items-center gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full flex items-center justify-between text-[#f1ede4]">
                <span className="font-arch font-semibold text-sm uppercase tracking-[0.16em] text-[#d4c8b2]">
                  {GALLERY_PLATES[lightboxIdx].eventTag}
                </span>
                <button
                  type="button"
                  aria-label="Close photograph viewer"
                  onClick={() => setLightboxIdx(null)}
                  className="w-10 h-10 rounded-full border border-[#f1ede4]/30 inline-flex items-center justify-center hover:bg-[#f1ede4] hover:text-[#4e0b0c] transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="relative w-full aspect-[16/10] bg-[#2a1415] rounded-2xl overflow-hidden shadow-2xl">
                <SafeImage
                  src={GALLERY_PLATES[lightboxIdx].image}
                  alt={GALLERY_PLATES[lightboxIdx].imageAlt}
                  loading="eager"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="w-full flex items-center justify-between gap-4 text-[#f1ede4]">
                <button
                  type="button"
                  aria-label="Previous photograph"
                  onClick={() =>
                    setLightboxIdx(wrapIndex(lightboxIdx - 1, GALLERY_PLATES.length))
                  }
                  className="w-11 h-11 rounded-full border border-[#f1ede4]/30 inline-flex items-center justify-center hover:bg-[#f1ede4] hover:text-[#4e0b0c] transition-colors cursor-pointer shrink-0"
                >
                  <ArrowLeft size={18} />
                </button>

                <p className="font-body text-sm sm:text-base text-center text-[#f1ede4]/88">
                  {GALLERY_PLATES[lightboxIdx].imageAlt}
                </p>

                <button
                  type="button"
                  aria-label="Next photograph"
                  onClick={() =>
                    setLightboxIdx(wrapIndex(lightboxIdx + 1, GALLERY_PLATES.length))
                  }
                  className="w-11 h-11 rounded-full border border-[#f1ede4]/30 inline-flex items-center justify-center hover:bg-[#f1ede4] hover:text-[#4e0b0c] transition-colors cursor-pointer shrink-0"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
