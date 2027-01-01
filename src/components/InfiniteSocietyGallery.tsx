import { ArrowLeft, ArrowRight, Expand, Move, Shuffle, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { GALLERY_PLATES, type GalleryPlate } from "../data/societyData";
import { pauseSmoothScroll } from "../lib/gsapSetup";
import { wrapIndex } from "../utils/deckLogic";
import { pickRandomizedGalleryBatch } from "../utils/galleryShuffle";
import { getResponsiveSrcSet } from "../utils/responsiveImage";
import {
  DraggableContainer,
  GridBody,
  GridItem,
  useInfiniteGridDragGuard,
} from "./ui/infinite-drag-scroll";

const TILE_BATCH_SIZE = 24;

function InfiniteGalleryTile({
  plate,
  index,
  onSelect,
}: {
  plate: GalleryPlate;
  index: number;
  onSelect: (plate: GalleryPlate) => void;
}) {
  const wasRecentlyDragged = useInfiniteGridDragGuard();

  const handleClick = () => {
    if (wasRecentlyDragged()) return;
    onSelect(plate);
  };

  // Vary masonry card proportions subtly for an authentic museum exhibition rhythm
  const sizeClass =
    index % 3 === 0
      ? "h-44 w-56 sm:h-56 sm:w-76 md:h-64 md:w-88"
      : index % 3 === 1
        ? "h-52 w-44 sm:h-64 sm:w-56 md:h-76 md:w-64"
        : "h-44 w-52 sm:h-54 sm:w-68 md:h-60 md:w-78";

  return (
    <GridItem
      itemIndex={index}
      className={`group relative ${sizeClass} bg-[#3d0a0b] border border-[#f1ede4]/16 shadow-[0_18px_38px_-16px_rgba(12,2,3,0.75)] transition-[border-color,box-shadow] duration-300 hover:border-[#c8d5de]/75 hover:shadow-[0_24px_46px_-14px_rgba(12,2,3,0.9)]`}
    >
      <button
        type="button"
        onClick={handleClick}
        aria-label={`Inspect photograph: ${plate.imageAlt}`}
        className="relative block w-full h-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c8d5de]"
      >
        <img
          src={plate.image}
          srcSet={getResponsiveSrcSet(plate.image)}
          sizes="(max-width: 640px) 240px, 360px"
          alt={plate.imageAlt}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#240506]/85 via-[#240506]/28 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
        <span className="pointer-events-none absolute left-3 bottom-2.5 rounded-full bg-[#360708]/86 border border-[#c8d5de]/30 px-2.5 py-0.5 font-arch font-bold text-[10px] uppercase tracking-[0.16em] text-[#f1ede4] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          {plate.eventTag}
        </span>
      </button>
    </GridItem>
  );
}

function GalleryLightbox({
  plates,
  activeIdx,
  onClose,
  onStep,
}: {
  plates: readonly GalleryPlate[];
  activeIdx: number | null;
  onClose: () => void;
  onStep: (delta: 1 | -1) => void;
}) {
  useEffect(() => {
    if (activeIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onStep(1);
      else if (e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIdx, onClose, onStep]);

  if (activeIdx === null || !plates[activeIdx]) return null;
  const activePlate = plates[activeIdx];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photograph viewer"
      data-lenis-prevent
      onClick={onClose}
      className="animate-modal-backdrop fixed inset-0 z-[170] bg-[#180405]/92 backdrop-blur-[6px] flex items-center justify-center p-4 sm:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-sheet relative max-w-5xl w-full flex flex-col items-center gap-4"
      >
        <div className="w-full flex items-center justify-between gap-4 text-[#f1ede4]">
          <span className="inline-flex items-center rounded-full bg-[#4e0b0c] border border-[#c8d5de]/30 px-3.5 py-1 font-arch font-bold text-[11px] uppercase tracking-[0.18em] text-[#c8d5de]">
            {activePlate.eventTag}
          </span>
          <button
            type="button"
            aria-label="Close photograph viewer"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#f1ede4]/30 bg-[#360708] px-4 py-1.5 font-arch font-bold text-[10.5px] uppercase tracking-[0.16em] text-[#f1ede4] hover:bg-[#f1ede4] hover:text-[#360708] transition-colors cursor-pointer"
          >
            <span>Close</span>
            <X size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="relative w-full aspect-[16/10] max-h-[72svh] bg-[#240506] rounded-[16px] overflow-hidden border border-[#f1ede4]/16 shadow-2xl">
          <img
            src={activePlate.image}
            alt={activePlate.imageAlt}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain"
          />
        </div>

        <div className="w-full flex items-center justify-between gap-4 text-[#f1ede4]">
          <button
            type="button"
            aria-label="Previous photograph"
            onClick={() => onStep(-1)}
            className="w-11 h-11 rounded-full border border-[#f1ede4]/28 bg-[#360708]/80 inline-flex items-center justify-center hover:bg-[#f1ede4] hover:text-[#360708] transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft size={17} aria-hidden="true" />
          </button>

          <p className="font-body text-sm sm:text-base text-center text-[#e4dccd]">
            {activePlate.imageAlt}
          </p>

          <button
            type="button"
            aria-label="Next photograph"
            onClick={() => onStep(1)}
            className="w-11 h-11 rounded-full border border-[#f1ede4]/28 bg-[#360708]/80 inline-flex items-center justify-center hover:bg-[#f1ede4] hover:text-[#360708] transition-colors cursor-pointer shrink-0"
          >
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * Full-Viewport Portaled Infinite Self-Moving + Draggable Society Gallery Modal.
 * Used by both "Open full gallery" on Home and "Full Screen" on the Events page.
 */
export function InfiniteSocietyGalleryModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [shuffleKey, setShuffleKey] = useState(0);
  const [plates, setPlates] = useState<GalleryPlate[]>(() =>
    pickRandomizedGalleryBatch(GALLERY_PLATES, TILE_BATCH_SIZE)
  );
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Freshly randomize every time the modal opens
  useEffect(() => {
    if (!open) return;
    setPlates(pickRandomizedGalleryBatch(GALLERY_PLATES, TILE_BATCH_SIZE));
    setShuffleKey((k) => k + 1);
    setLightboxIdx(null);
  }, [open]);

  useEffect(() => {
    pauseSmoothScroll(open);
    if (!open) return;

    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && lightboxIdx === null) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
      window.removeEventListener("keydown", onKeyDown);
      pauseSmoothScroll(false);
    };
  }, [open, lightboxIdx, onClose]);

  const handleShuffle = useCallback(() => {
    setPlates(pickRandomizedGalleryBatch(GALLERY_PLATES, TILE_BATCH_SIZE));
    setShuffleKey((k) => k + 1);
  }, []);

  const handleSelectPlate = useCallback((plate: GalleryPlate) => {
    const idx = GALLERY_PLATES.findIndex((p) => p.id === plate.id);
    setLightboxIdx(idx >= 0 ? idx : 0);
  }, []);

  const handleStepLightbox = useCallback((delta: 1 | -1) => {
    setLightboxIdx((prev) =>
      prev === null ? null : wrapIndex(prev + delta, GALLERY_PLATES.length)
    );
  }, []);

  if (!open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Society Photographic Gallery"
      data-lenis-prevent
      className="animate-modal-backdrop fixed inset-0 z-[155] bg-[#2a0708] text-[#f1ede4] overflow-hidden"
    >
      {/* Floating Minimalist Top Header */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-3 px-4 sm:px-8 py-4 bg-gradient-to-b from-[#200506]/92 via-[#200506]/55 to-transparent">
        <div className="pointer-events-auto">
          <span className="block font-arch font-bold text-[10px] uppercase tracking-[0.22em] text-[#c8d5de]">
            RNSIT MUNSOC Archive
          </span>
          <h3 className="font-hero uppercase text-xl sm:text-2xl tracking-[0.05em] text-[#f1ede4] leading-tight">
            Society <span className="text-[#c8d5de]">Gallery</span>
          </h3>
        </div>

        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-[#360708]/80 border border-[#f1ede4]/16 px-3.5 py-1.5 font-arch font-semibold text-[10px] uppercase tracking-[0.16em] text-[#e4dccd]">
            <Move size={11} aria-hidden="true" />
            <span>Drag or scroll to explore</span>
          </span>

          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#c8d5de]/35 bg-[#360708]/85 px-3.5 py-1.5 font-arch font-bold text-[10.5px] uppercase tracking-[0.16em] text-[#c8d5de] hover:bg-[#c8d5de] hover:text-[#2a1415] transition-colors cursor-pointer"
          >
            <Shuffle size={12} aria-hidden="true" />
            <span>Shuffle</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close society gallery"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#f1ede4]/30 bg-[#4e0b0c] px-4 py-1.5 font-arch font-bold text-[10.5px] uppercase tracking-[0.16em] text-[#f1ede4] hover:bg-[#f1ede4] hover:text-[#360708] transition-colors cursor-pointer"
          >
            <span>Close</span>
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Infinite Self-Moving + Draggable + Wheel-Panning Masonry Canvas */}
      <DraggableContainer
        key={shuffleKey}
        variant="masonry"
        autoDrift={true}
        driftSpeed={{ x: -24, y: -14 }}
        paused={lightboxIdx !== null}
        enableWheelScroll={true}
        viewportClassName="h-dvh w-full"
        className="bg-[#2a0708]"
      >
        <GridBody>
          {plates.map((plate, index) => (
            <InfiniteGalleryTile
              key={`${shuffleKey}-${plate.id}`}
              plate={plate}
              index={index}
              onSelect={handleSelectPlate}
            />
          ))}
        </GridBody>
      </DraggableContainer>

      <GalleryLightbox
        plates={GALLERY_PLATES}
        activeIdx={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onStep={handleStepLightbox}
      />
    </div>,
    document.body
  );
}

/**
 * Inline Main Gallery Section for the Events Page:
 * Infinite self-moving + draggable randomized masonry canvas in our Old Bordeaux & Sky-Slate theme,
 * with click-to-open image viewer, shuffle control, and 1-click Full Screen mode (no photo counts).
 */
export function InfiniteSocietyGallerySection() {
  const [shuffleKey, setShuffleKey] = useState(0);
  const [plates, setPlates] = useState<GalleryPlate[]>(() =>
    pickRandomizedGalleryBatch(GALLERY_PLATES, TILE_BATCH_SIZE)
  );
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [fullScreenOpen, setFullScreenOpen] = useState(false);

  const handleShuffle = useCallback(() => {
    setPlates(pickRandomizedGalleryBatch(GALLERY_PLATES, TILE_BATCH_SIZE));
    setShuffleKey((k) => k + 1);
  }, []);

  const handleSelectPlate = useCallback((plate: GalleryPlate) => {
    const idx = GALLERY_PLATES.findIndex((p) => p.id === plate.id);
    setLightboxIdx(idx >= 0 ? idx : 0);
  }, []);

  const handleStepLightbox = useCallback((delta: 1 | -1) => {
    setLightboxIdx((prev) =>
      prev === null ? null : wrapIndex(prev + delta, GALLERY_PLATES.length)
    );
  }, []);

  useEffect(() => {
    if (lightboxIdx === null) return;
    pauseSmoothScroll(true);
    return () => pauseSmoothScroll(false);
  }, [lightboxIdx]);

  return (
    <>
      <section
        id="events-gallery"
        data-nav-theme="alabaster"
        className="relative bg-[#f1ede4] text-[#2a1415] pt-14 sm:pt-18 pb-16 sm:pb-22 overflow-x-clip"
      >
        {/* Clean Upright Header (No Photo Count, No Italics, No Dashes/Dots) */}
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-10 mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-block font-arch font-bold text-[10.5px] uppercase tracking-[0.22em] text-[#5f839e] mb-1.5">
              Photographic Archive
            </span>
            <h2 className="font-hero uppercase text-[clamp(2rem,4vw,3.3rem)] leading-[0.92] tracking-[0.04em] text-[#4e0b0c]">
              Society <span className="text-[#5f839e]">Gallery</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 font-arch font-semibold text-[10.5px] uppercase tracking-[0.16em] text-[#6a494a] mr-1">
              <Move size={12} className="text-[#5f839e]" aria-hidden="true" />
              <span>Drag to explore or click any frame</span>
            </span>

            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#4e0b0c]/22 bg-[#faf7f1] px-3.5 py-1.5 font-arch font-bold text-[10.5px] uppercase tracking-[0.16em] text-[#4e0b0c] hover:bg-[#4e0b0c] hover:text-[#f1ede4] transition-colors cursor-pointer"
            >
              <Shuffle size={12} aria-hidden="true" />
              <span>Shuffle</span>
            </button>

            <button
              type="button"
              onClick={() => setFullScreenOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4e0b0c] px-4 py-1.5 font-arch font-bold text-[10.5px] uppercase tracking-[0.16em] text-[#f1ede4] hover:bg-[#5f839e] transition-colors cursor-pointer"
            >
              <Expand size={12} aria-hidden="true" />
              <span>Full Screen</span>
            </button>
          </div>
        </div>

        {/* Framed Infinite Self-Moving + Draggable Masonry Canvas in Deep Old Bordeaux */}
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
          <div className="relative rounded-[18px] overflow-hidden border border-[#4e0b0c]/22 bg-[#2a0708] shadow-[0_30px_70px_-28px_rgba(42,20,21,0.52)]">
            {/* Subtle Edge Vignette Blending Frames Smoothly at Perimeter */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20"
              style={{
                boxShadow: "inset 0 0 64px 18px rgba(34, 6, 7, 0.72)",
              }}
            />

            <DraggableContainer
              key={shuffleKey}
              variant="masonry"
              autoDrift={true}
              driftSpeed={{ x: -22, y: -12 }}
              paused={lightboxIdx !== null || fullScreenOpen}
              enableWheelScroll={false}
              viewportClassName="h-[68svh] min-h-[460px] max-h-[720px] w-full"
              className="bg-[#2a0708]"
            >
              <GridBody>
                {plates.map((plate, index) => (
                  <InfiniteGalleryTile
                    key={`${shuffleKey}-${plate.id}`}
                    plate={plate}
                    index={index}
                    onSelect={handleSelectPlate}
                  />
                ))}
              </GridBody>
            </DraggableContainer>
          </div>
        </div>
      </section>

      <GalleryLightbox
        plates={GALLERY_PLATES}
        activeIdx={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onStep={handleStepLightbox}
      />

      <InfiniteSocietyGalleryModal
        open={fullScreenOpen}
        onClose={() => setFullScreenOpen(false)}
      />
    </>
  );
}
