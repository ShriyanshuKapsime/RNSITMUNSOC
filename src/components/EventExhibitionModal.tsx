import {
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { EventEditionRecord } from "../data/eventsTimelineData";
import { getResponsiveSrcSet, getThumbUrl } from "../utils/responsiveImage";
import { SafeImage } from "./SafeImage";

export interface ExhibitionModalPayload {
  id: string;
  title: string;
  categoryLabel: string;
  chapterIndexLabel?: string;
  editions: readonly EventEditionRecord[];
}

interface EventExhibitionModalProps {
  event: ExhibitionModalPayload | null;
  onClose: () => void;
  onStepEvent?: (delta: 1 | -1) => void;
}

/**
 * Near-full-page (95vw x 92svh) Event Exhibition Modal:
 * 1. Rich Deep Old Bordeaux hero showcase displaying the FULL centered main photograph
 *    (zero cropped heads/stage letters) with the monumental Event Name overlaid over it
 * 2. Sky-Slate editorial event brief & structured details directly below
 * 3. Clean, normal 3-column animated photo gallery grid (no bulky slideshow) with optional click-to-zoom lightbox
 */
export function EventExhibitionModal({
  event,
  onClose,
  onStepEvent,
}: EventExhibitionModalProps) {
  const [editionIdx, setEditionIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setEditionIdx(0);
    setLightboxIdx(null);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [event?.id]);

  const activeEdition = event
    ? event.editions[editionIdx] ?? event.editions[0]
    : null;
  const photos = activeEdition?.gallery?.length
    ? activeEdition.gallery
    : activeEdition
      ? [activeEdition.image]
      : [];

  const stepLightbox = useCallback(
    (delta: 1 | -1) => {
      if (photos.length <= 1) return;
      setLightboxIdx((prev) =>
        prev === null ? null : (prev + delta + photos.length) % photos.length
      );
    },
    [photos.length]
  );

  // Lock background scroll & support Escape / Arrow navigation
  useEffect(() => {
    if (!event) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxIdx !== null) setLightboxIdx(null);
        else onClose();
      } else if (lightboxIdx !== null) {
        if (e.key === "ArrowRight") stepLightbox(1);
        else if (e.key === "ArrowLeft") stepLightbox(-1);
      } else if (onStepEvent) {
        if (e.key === "ArrowRight") onStepEvent(1);
        else if (e.key === "ArrowLeft") onStepEvent(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [event, lightboxIdx, onClose, onStepEvent, stepLightbox]);

  if (!event || !activeEdition) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${event.title} Event Exhibition`}
      data-lenis-prevent
      onClick={onClose}
      className="animate-modal-backdrop fixed inset-0 z-[140] bg-[#180405]/84 backdrop-blur-[8px] flex items-center justify-center p-2 sm:p-4 lg:p-5"
    >
      <div
        ref={scrollContainerRef}
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-sheet relative w-[95vw] max-w-[1320px] h-[92svh] overflow-y-auto rounded-[18px] bg-[#f1ede4] text-[#2a1415] border border-[#d4c8b2]/45 shadow-[0_42px_100px_-20px_rgba(10,2,3,0.84)]"
      >
        {/* STICKY DEEP OLD BORDEAUX TOP BAR */}
        <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 bg-[#360708]/96 backdrop-blur-md border-b border-[#f1ede4]/12 px-4 sm:px-8 py-3 text-[#f1ede4]">
          <div className="flex items-center gap-2">
            {onStepEvent ? (
              <>
                <button
                  type="button"
                  onClick={() => onStepEvent(-1)}
                  aria-label="Previous event"
                  className="w-8 h-8 rounded-full border border-[#f1ede4]/24 text-[#f1ede4] hover:bg-[#f1ede4] hover:text-[#360708] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                </button>
                {event.chapterIndexLabel && (
                  <span className="font-arch font-bold text-[11px] uppercase tracking-[0.18em] text-[#c8d5de] px-1.5">
                    {event.chapterIndexLabel}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onStepEvent(1)}
                  aria-label="Next event"
                  className="w-8 h-8 rounded-full border border-[#f1ede4]/24 text-[#f1ede4] hover:bg-[#f1ede4] hover:text-[#360708] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </>
            ) : (
              <span className="font-arch font-bold text-[11px] uppercase tracking-[0.18em] text-[#c8d5de]">
                {event.categoryLabel}
              </span>
            )}
          </div>

          {/* Edition Switcher Tabs for Multi-Edition Flagships (NEXUS / ATLAS) */}
          {event.editions.length > 1 && (
            <div
              role="tablist"
              aria-label={`${event.title} editions`}
              className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#240506]/85 border border-[#f1ede4]/14 p-1"
            >
              {event.editions.map((ed, idx) => {
                const active = idx === editionIdx;
                return (
                  <button
                    key={ed.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setEditionIdx(idx);
                      setLightboxIdx(null);
                    }}
                    className={`rounded-full px-3.5 py-1 font-arch font-bold text-[10.5px] uppercase tracking-[0.14em] transition-all duration-300 cursor-pointer ${
                      active
                        ? "bg-[#c8d5de] text-[#2a1415]"
                        : "text-[#f1ede4]/78 hover:text-[#f1ede4]"
                    }`}
                  >
                    {ed.label} ({ed.year})
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close event exhibition"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#f1ede4]/28 bg-[#4e0b0c] px-4 py-1.5 font-arch font-bold text-[10.5px] uppercase tracking-[0.16em] text-[#f1ede4] hover:bg-[#f1ede4] hover:text-[#360708] transition-colors cursor-pointer"
          >
            <span>Close</span>
            <X size={13} aria-hidden="true" />
          </button>
        </div>

        {/* 1) TOP DEEP OLD BORDEAUX HERO SHOWCASE — FULL CENTERED MAIN PHOTO WITH TITLE OVERLAY */}
        <div className="relative bg-[#2b0607] px-4 sm:px-8 pt-5 pb-6 sm:pt-7 sm:pb-8">
          <div className="relative mx-auto w-full max-w-[1060px] aspect-[16/10] sm:aspect-[16/9] max-h-[480px] rounded-[14px] overflow-hidden bg-[#1e0405] shadow-[0_24px_56px_-18px_rgba(8,1,2,0.72)]">
            <div
              key={`hero-${activeEdition.id}`}
              className="animate-cinema-hero-reveal absolute inset-0"
            >
              {/* Lightweight Ambient Color Backdrop (uses 800w thumb + moderate blur while full-res hero renders crisp on top!) */}
              <img
                src={getThumbUrl(activeEdition.image)}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-36 saturate-115"
              />
              <SafeImage
                src={activeEdition.image}
                alt={activeEdition.imageAlt}
                fallbackTitle={activeEdition.label}
                className="relative z-10 w-full h-full object-contain object-center"
              />
            </div>

            {/* Bottom Scrim Strictly Along Lower Edge So Whole Photo Stays Bright & Centered */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] z-20"
              style={{
                background:
                  "linear-gradient(to top, rgba(22,4,5,0.92) 0%, rgba(34,7,8,0.52) 52%, rgba(22,4,5,0) 100%)",
              }}
            />

            {/* Event Name Written Directly Over Bottom of Centered Main Photo */}
            <div className="absolute inset-x-0 bottom-0 z-30 p-4 sm:p-7 lg:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div
                key={`hero-copy-${activeEdition.id}`}
                className="animate-cinema-tile-stagger max-w-2xl"
              >
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="inline-flex items-center rounded-full bg-[#4e0b0c]/88 border border-[#f1ede4]/24 px-3 py-0.5 font-arch font-bold text-[10px] uppercase tracking-[0.18em] text-[#f1ede4]">
                    {activeEdition.year}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-[#5f839e]/42 backdrop-blur-md border border-[#c8d5de]/40 px-3 py-0.5 font-arch font-bold text-[10px] uppercase tracking-[0.18em] text-[#eef4f8]">
                    {event.categoryLabel}
                  </span>
                </div>

                <h2 className="font-hero uppercase text-[clamp(1.75rem,3.8vw,3.3rem)] leading-[0.95] tracking-[0.04em] text-[#f1ede4] drop-shadow-[0_4px_16px_rgba(10,2,3,0.55)]">
                  {activeEdition.label}
                </h2>
                <p className="mt-1.5 font-body text-xs sm:text-sm text-[#dce5ed]">
                  {activeEdition.highlightMeta}
                </p>
              </div>

              {activeEdition.href && (
                <a
                  href={activeEdition.href}
                  target="_blank"
                  rel="noreferrer"
                  className="diplomatic-btn shrink-0 self-start sm:self-end inline-flex items-center gap-2 rounded-full bg-[#c8d5de] text-[#2a1415] hover:bg-[#f1ede4] font-arch font-bold text-[11px] uppercase tracking-[0.14em] px-4 py-2 shadow-lg"
                >
                  <span>Visit Event Website</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* 2) SKY-SLATE TINTED EVENT INFORMATION BAND */}
        <div
          key={`brief-${activeEdition.id}`}
          className="animate-cinema-tile-stagger bg-[#e4ecf1]/75 border-b border-[#5f839e]/22 px-5 sm:px-10 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10"
        >
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-block font-arch font-bold text-[10.5px] uppercase tracking-[0.22em] text-[#4e0b0c]">
              About This Event
            </span>
            <p className="font-body text-base sm:text-[1.05rem] leading-[1.72] text-[#2a1415]">
              {activeEdition.summary}
            </p>
            <p className="font-body text-sm sm:text-[0.95rem] leading-[1.7] text-[#4f3a3b]">
              {activeEdition.details}
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center divide-y divide-[#4e0b0c]/14 border-t lg:border-t-0 lg:border-l border-[#4e0b0c]/14 pt-4 lg:pt-0 lg:pl-8">
            <div className="flex items-start gap-3 py-3 first:pt-0">
              <Calendar size={15} className="text-[#4e0b0c] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-arch font-bold text-[10px] uppercase tracking-[0.18em] text-[#5f839e]">
                  Date
                </p>
                <p className="font-body font-medium text-sm sm:text-[0.95rem] text-[#2a1415]">
                  {activeEdition.dateLabel}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3">
              <MapPin size={15} className="text-[#5f839e] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-arch font-bold text-[10px] uppercase tracking-[0.18em] text-[#5f839e]">
                  Venue
                </p>
                <p className="font-body font-medium text-sm sm:text-[0.95rem] text-[#2a1415]">
                  {activeEdition.location}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3 last:pb-0">
              <Sparkles size={15} className="text-[#4e0b0c] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-arch font-bold text-[10px] uppercase tracking-[0.18em] text-[#5f839e]">
                  Highlights
                </p>
                <p className="font-body font-medium text-sm sm:text-[0.95rem] text-[#2a1415]">
                  {activeEdition.highlightMeta}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3) CLEAN NORMAL ARCHIVAL PHOTO GALLERY GRID (ZERO BULKY SLIDESHOW) */}
        <div className="px-5 sm:px-10 py-7 sm:py-9">
          <div className="flex items-baseline justify-between gap-3 mb-5">
            <div>
              <span className="font-arch font-bold text-[10.5px] uppercase tracking-[0.22em] text-[#5f839e]">
                Photographic Archive
              </span>
              <h3 className="mt-0.5 font-hero uppercase text-xl sm:text-2xl tracking-[0.04em] text-[#4e0b0c]">
                {activeEdition.label} Photographs
              </h3>
            </div>
            <span className="font-arch font-bold text-[10.5px] uppercase tracking-[0.16em] text-[#6a494a]">
              {photos.length} {photos.length === 1 ? "Frame" : "Frames"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {photos.map((src, i) => (
              <button
                key={`${activeEdition.id}-grid-${src}`}
                type="button"
                style={{ animationDelay: `${Math.min(i * 55, 420)}ms` }}
                onClick={() => setLightboxIdx(i)}
                aria-label={`Inspect photograph ${i + 1} of ${photos.length}`}
                className="animate-cinema-tile-stagger group relative aspect-[3/2] w-full overflow-hidden rounded-[10px] bg-[#2a0a0b] shadow-[0_14px_28px_-16px_rgba(42,20,21,0.38)] hover:-translate-y-1 hover:shadow-[0_22px_38px_-14px_rgba(78,11,12,0.44)] transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4e0b0c]"
              >
                <SafeImage
                  src={src}
                  srcSet={getResponsiveSrcSet(src)}
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 420px"
                  alt={`${activeEdition.label} photograph ${i + 1}`}
                  fallbackTitle={activeEdition.label}
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#240506]/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full bg-[#f1ede4]/92 px-2.5 py-0.5 font-hero text-[10.5px] tracking-[0.06em] text-[#4e0b0c] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                  {String(i + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* OPTIONAL CLICK-TO-ENLARGE LIGHTBOX OVERLAY */}
      {lightboxIdx !== null && photos[lightboxIdx] && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setLightboxIdx(null);
          }}
          className="fixed inset-0 z-[150] bg-[#120304]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx(null);
            }}
            aria-label="Close full photograph"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 inline-flex items-center gap-1.5 rounded-full border border-[#f1ede4]/28 bg-[#360708] px-4 py-1.5 font-arch font-bold text-[10.5px] uppercase tracking-[0.16em] text-[#f1ede4] hover:bg-[#f1ede4] hover:text-[#360708] transition-colors cursor-pointer"
          >
            <span>Close</span>
            <X size={13} aria-hidden="true" />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(-1);
                }}
                aria-label="Previous photograph"
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#f1ede4]/90 text-[#4e0b0c] hover:bg-[#4e0b0c] hover:text-[#f1ede4] inline-flex items-center justify-center shadow-lg transition-colors cursor-pointer"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(1);
                }}
                aria-label="Next photograph"
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#f1ede4]/90 text-[#4e0b0c] hover:bg-[#4e0b0c] hover:text-[#f1ede4] inline-flex items-center justify-center shadow-lg transition-colors cursor-pointer"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-cinema-hero-reveal relative max-w-[90vw] max-h-[84svh] flex flex-col items-center gap-3"
          >
            <img
              src={photos[lightboxIdx]}
              alt={`${activeEdition.label} photograph ${lightboxIdx + 1}`}
              loading="lazy"
              decoding="async"
              className="max-w-full max-h-[78svh] object-contain rounded-[10px] shadow-2xl"
            />
            <span className="font-arch font-bold text-[11px] uppercase tracking-[0.18em] text-[#c8d5de]">
              {activeEdition.label} ({String(lightboxIdx + 1).padStart(2, "0")} of{" "}
              {String(photos.length).padStart(2, "0")})
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
