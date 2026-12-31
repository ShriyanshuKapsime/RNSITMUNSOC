import { ArrowLeft, ArrowUpRight, BookOpen, Download, FileText } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  BookCoverEmblem,
  UrbanworksBookReader,
} from "../components/UrbanworksBookReader";
import {
  COMPLETE_COMPENDIUM_PDF,
  RESOURCE_BOOKS,
} from "../data/resourcesBooksData";
import { RESOURCES_LIST } from "../data/societyData";

interface ResourcesPageProps {
  onBackHome: () => void;
}

const SILK_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type BookEntryMode = "shelf-flight" | "volume-switch";

interface PendingFlightRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function ResourcesPage({ onBackHome }: ResourcesPageProps) {
  /** null = all 4 books displayed in a horizontal line; string = selected book brought forward to study */
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  /** Keeps the 4-book shelf gently fading backward during the first 420ms of FLIP flight */
  const [shelfDepartingId, setShelfDepartingId] = useState<string | null>(null);
  /** Controls smooth closing & exit before switching volumes or returning to shelf */
  const [isClosingBook, setIsClosingBook] = useState(false);
  const [stageExitMode, setStageExitMode] = useState<"none" | "switch" | "shelf">("none");
  const [switchDir, setSwitchDir] = useState<1 | -1>(1);
  const [entryMode, setEntryMode] = useState<BookEntryMode>("shelf-flight");
  const [openDelayMs, setOpenDelayMs] = useState(740);
  const [showStudyChrome, setShowStudyChrome] = useState(false);
  const [shelfEntranceKey, setShelfEntranceKey] = useState(0);

  const bookCardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const closedFrontCoverRef = useRef<HTMLDivElement | null>(null);
  const pendingFlightRectRef = useRef<PendingFlightRect | null>(null);
  const timersRef = useRef<number[]>([]);

  const selectedBook =
    RESOURCE_BOOKS.find((b) => b.id === selectedBookId) ?? null;

  const conferenceLinks = RESOURCES_LIST.filter((r) => Boolean(r.href));

  const clearScheduled = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => () => clearScheduled(), [clearScheduled]);

  /**
   * Select a volume from the 4-book horizontal shelf:
   * Captures the clicked book's exact viewport box for a true sub-pixel FLIP flight
   * directly to dead-center of the study desk, THEN smoothly opens its front cover.
   */
  const handleSelectFromShelf = useCallback(
    (bookId: string) => {
      clearScheduled();
      const cardEl = bookCardRefs.current[bookId];
      if (cardEl && window.innerWidth >= 1024) {
        const rect = cardEl.getBoundingClientRect();
        pendingFlightRectRef.current = {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        };
      } else {
        pendingFlightRectRef.current = null;
      }

      setShelfDepartingId(bookId);
      setEntryMode("shelf-flight");
      setOpenDelayMs(740);
      setIsClosingBook(false);
      setStageExitMode("none");
      setShowStudyChrome(false);
      setSelectedBookId(bookId);

      // Reveal quiet study bar & bottom turn bar right as the flying book lands in center
      schedule(() => setShowStudyChrome(true), 280);
      schedule(() => setShelfDepartingId(null), 460);
    },
    [clearScheduled, schedule]
  );

  /**
   * Switch cleanly between volumes while studying (Vol I <-> Vol II <-> Vol III <-> Vol IV):
   * Smoothly folds the current book & glides it aside in direction of travel,
   * glides the new volume smoothly into dead-center, then opens its cover.
   */
  const handleSwitchVolume = useCallback(
    (targetBookId: string) => {
      if (!selectedBookId || targetBookId === selectedBookId) return;
      clearScheduled();

      const fromIdx = RESOURCE_BOOKS.findIndex((b) => b.id === selectedBookId);
      const toIdx = RESOURCE_BOOKS.findIndex((b) => b.id === targetBookId);
      const dir: 1 | -1 = toIdx >= fromIdx ? 1 : -1;

      setSwitchDir(dir);
      setIsClosingBook(true);
      setStageExitMode("switch");

      schedule(() => {
        pendingFlightRectRef.current = null;
        setEntryMode("volume-switch");
        setOpenDelayMs(600);
        setIsClosingBook(false);
        setStageExitMode("none");
        setShowStudyChrome(true);
        setSelectedBookId(targetBookId);
      }, 450);
    },
    [selectedBookId, clearScheduled, schedule]
  );

  /**
   * Return smoothly from studying a volume back to the 4-book horizontal shelf:
   * Folds the open cover cleanly, gently settles out, then reveals all 4 books in sequence.
   */
  const handleBackToShelf = useCallback(() => {
    if (!selectedBookId) return;
    clearScheduled();
    setIsClosingBook(true);
    setStageExitMode("shelf");
    setShowStudyChrome(false);

    schedule(() => {
      pendingFlightRectRef.current = null;
      setSelectedBookId(null);
      setShelfDepartingId(null);
      setIsClosingBook(false);
      setStageExitMode("none");
      setShelfEntranceKey((k) => k + 1);
    }, 440);
  }, [selectedBookId, clearScheduled, schedule]);

  /**
   * True GPU FLIP / Smooth Glide Entrance executed synchronously before first paint:
   * - On shelf click: starts at exact shelf slot rect and glides smoothly to center (680ms)
   * - On volume switch: starts subtly offset horizontally and glides cleanly to center (560ms)
   */
  useLayoutEffect(() => {
    if (!selectedBookId) return;
    const wrapper = stageWrapperRef.current;
    if (!wrapper) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      wrapper.style.transition = "none";
      wrapper.style.transform = "translate3d(0, 0, 0) scale(1)";
      wrapper.style.opacity = "1";
      return;
    }

    if (entryMode === "shelf-flight" && pendingFlightRectRef.current && closedFrontCoverRef.current) {
      const source = pendingFlightRectRef.current;
      pendingFlightRectRef.current = null;

      // Measure exact resting closed front cover rect dead-center on desk
      wrapper.style.transition = "none";
      wrapper.style.transformOrigin = "center center";
      wrapper.style.transform = "translate3d(0, 0, 0) scale(1)";
      wrapper.style.opacity = "1";
      const wrapperRect = wrapper.getBoundingClientRect();
      const target = closedFrontCoverRef.current.getBoundingClientRect();

      if (target.width > 0 && target.height > 0) {
        const targetCx = target.left + target.width / 2;
        const targetCy = target.top + target.height / 2;
        const originX = targetCx - wrapperRect.left;
        const originY = targetCy - wrapperRect.top;
        const dx = source.left + source.width / 2 - targetCx;
        const dy = source.top + source.height / 2 - targetCy;
        const sx = source.width / target.width;
        const sy = source.height / target.height;

        wrapper.style.transformOrigin = `${originX.toFixed(1)}px ${originY.toFixed(1)}px`;
        wrapper.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(
          1
        )}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
        wrapper.style.opacity = "1";

        let raf2 = 0;
        const raf1 = window.requestAnimationFrame(() => {
          raf2 = window.requestAnimationFrame(() => {
            wrapper.style.transition =
              "transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease-out";
            wrapper.style.transform = "translate3d(0, 0, 0) scale(1)";
          });
        });

        return () => {
          window.cancelAnimationFrame(raf1);
          window.cancelAnimationFrame(raf2);
        };
      }
    }

    // Smooth lateral glide-in when switching volumes (or mobile fallback)
    const startX = entryMode === "volume-switch" ? switchDir * 56 : 0;
    const startY = entryMode === "volume-switch" ? 6 : 22;
    wrapper.style.transition = "none";
    wrapper.style.transformOrigin = "center center";
    wrapper.style.transform = `translate3d(${startX}px, ${startY}px, 0) scale(0.95)`;
    wrapper.style.opacity = "0";

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        wrapper.style.transition =
          "transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms cubic-bezier(0.22, 1, 0.36, 1)";
        wrapper.style.transform = "translate3d(0, 0, 0) scale(1)";
        wrapper.style.opacity = "1";
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [selectedBookId, entryMode, switchDir]);

  // Smooth lateral / gentle settle exit transform when leaving active volume
  useEffect(() => {
    const wrapper = stageWrapperRef.current;
    if (!wrapper) return;
    if (stageExitMode === "switch") {
      wrapper.style.transition =
        "transform 430ms cubic-bezier(0.4, 0, 0.2, 1), opacity 340ms ease-out";
      wrapper.style.transform = `translate3d(${-switchDir * 56}px, 4px, 0) scale(0.94)`;
      wrapper.style.opacity = "0";
    } else if (stageExitMode === "shelf") {
      wrapper.style.transition =
        "transform 420ms cubic-bezier(0.4, 0, 0.2, 1), opacity 320ms ease-out";
      wrapper.style.transform = "translate3d(0, 20px, 0) scale(0.93)";
      wrapper.style.opacity = "0";
    }
  }, [stageExitMode, switchDir]);

  const showShelfLayer = !selectedBook || shelfDepartingId !== null;
  const isShelfReceding = Boolean(selectedBook && shelfDepartingId !== null);

  return (
    <div className="min-h-screen bg-[#e9e2d5] text-[#2a1415]">
      {/* ================================================================= */}
      {/* SINGLE-SCREEN ARCHITECTURAL DESK (100svh ON DESKTOP — NO SCROLL!) */}
      {/* State A: 4 Clothbound Books in a Horizontal Line                  */}
      {/* State B: Selected Book Glides Smoothly to Center & Opens in 3D    */}
      {/* ================================================================= */}
      <section
        data-nav-theme="alabaster"
        className="relative pt-20 sm:pt-24 lg:pt-[5.15rem] pb-10 lg:pb-4 lg:h-[100svh] lg:min-h-[640px] lg:max-h-[1040px] lg:flex lg:flex-col lg:justify-between overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse 76% 66% at 50% 42%, #f4efe6 0%, #e8e1d3 72%, #ddd4c3 100%)",
        }}
      >
        {/* Subtle Printed Paper-Grain Atmosphere Across Studio Desk */}
        <div
          aria-hidden="true"
          className="book-paper-grain pointer-events-none absolute inset-0 opacity-65"
        />

        {/* =============================================================== */}
        {/* STATE A: ALL 4 BOOKS SIDE-BY-SIDE IN ONE HORIZONTAL LINE        */}
        {/* Staggered editorial entrance + smooth recession on selection    */}
        {/* =============================================================== */}
        {showShelfLayer && (
          <div
            key={`shelf-${shelfEntranceKey}`}
            className={`${
              isShelfReceding
                ? "pointer-events-none absolute inset-0 pt-20 sm:pt-24 lg:pt-[5.15rem] pb-10 lg:pb-4 z-10"
                : "relative z-10 flex-1"
            } max-w-[1380px] w-full mx-auto px-4 sm:px-8 flex flex-col justify-between gap-6 transition-all duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]`}
            style={{
              opacity: isShelfReceding ? 0 : 1,
              transform: isShelfReceding
                ? "translate3d(0, 14px, 0) scale(0.975)"
                : "translate3d(0, 0, 0) scale(1)",
            }}
          >
            {/* Compact Top Masthead */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, ease: SILK_EASE }}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
            >
              <div>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="editorial-link gap-1.5 font-arch font-semibold text-[10.5px] uppercase tracking-[0.2em] text-[#6a494a] hover:text-[#4e0b0c] cursor-pointer mb-1.5"
                >
                  <ArrowLeft size={12} aria-hidden="true" />
                  <span>Back to Home</span>
                </button>
                <h1 className="font-hero uppercase text-[clamp(2rem,3.6vw,3.2rem)] leading-[0.9] tracking-[0.05em] text-[#4e0b0c]">
                  Delegate <span className="text-[#5f839e]">Resources</span>
                </h1>
                <p className="mt-1 font-body text-sm text-[#5d4546]">
                  Select any volume below to bring it forward and study the Rules of Procedure.
                </p>
              </div>

              <a
                href={COMPLETE_COMPENDIUM_PDF.pdfUrl}
                download={COMPLETE_COMPENDIUM_PDF.fileName}
                className="diplomatic-btn self-start sm:self-end inline-flex items-center gap-2 rounded-full bg-[#5f839e] text-[#f1ede4] hover:bg-[#4e0b0c] px-4 py-2 font-arch font-bold text-[11px] uppercase tracking-[0.15em] shadow-[0_12px_24px_-10px_rgba(95,131,158,0.6)]"
              >
                <Download size={13} aria-hidden="true" />
                <span>Download All 4 PDFs</span>
              </a>
            </motion.div>

            {/* 4 Clothbound Hardcover Monographs in One Clean Horizontal Line */}
            <div className="my-auto py-2">
              <div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7 xl:gap-9 items-end"
                style={{ perspective: "1800px" }}
              >
                {RESOURCE_BOOKS.map((book, idx) => {
                  const isFlyingOut = shelfDepartingId === book.id;
                  return (
                    <motion.div
                      key={book.id}
                      initial={{ opacity: 0, y: 28, scale: 0.965 }}
                      animate={{
                        opacity: isFlyingOut ? 0 : 1,
                        y: 0,
                        scale: 1,
                      }}
                      transition={{
                        duration: isFlyingOut ? 0.01 : 0.72,
                        delay: isFlyingOut ? 0 : 0.07 + idx * 0.085,
                        ease: SILK_EASE,
                      }}
                      className="flex flex-col items-center"
                    >
                      <button
                        ref={(el) => {
                          bookCardRefs.current[book.id] = el;
                        }}
                        type="button"
                        onClick={() => handleSelectFromShelf(book.id)}
                        aria-label={`Open ${book.volumeLabel}: ${book.coverTitle}`}
                        className="group relative w-full max-w-[260px] lg:max-w-[275px] aspect-[0.843/1] text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4e0b0c] focus-visible:ring-offset-4 focus-visible:ring-offset-[#e9e2d5]"
                        style={{ transformStyle: "preserve-3d" }}
                      >
                        {/* Stepped Cream Paper Page Block Peeking Right Behind Hardcover Edge */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-[6px] bottom-[6px] -right-[5px] w-[7px] rounded-r-[2px] border-y border-r border-[#4e0b0c]/22 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-3"
                          style={{
                            background:
                              "repeating-linear-gradient(to left, #e6dfd0 0px, #f7f3ea 1px, #d4cab7 2px)",
                          }}
                        />

                        {/* Clothbound Hardcover Book Board */}
                        <div
                          style={{ backgroundColor: book.coverBg, color: book.coverInk }}
                          className="relative w-full h-full rounded-r-[5px] rounded-l-[2px] overflow-hidden border border-white/12 p-5 xl:p-6 flex flex-col justify-between shadow-[14px_24px_40px_-14px_rgba(42,20,21,0.42),4px_8px_16px_-8px_rgba(42,20,21,0.24)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-3 group-hover:scale-[1.03] group-hover:shadow-[20px_34px_56px_-14px_rgba(42,20,21,0.52)]"
                        >
                          {/* Embossed Cloth Spine Groove Along Left Edge */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 w-5"
                            style={{
                              background:
                                "linear-gradient(to right, rgba(0,0,0,0.36) 0%, rgba(255,255,255,0.09) 38%, rgba(0,0,0,0.22) 55%, rgba(255,255,255,0.05) 68%, transparent 100%)",
                            }}
                          />
                          <div
                            aria-hidden="true"
                            className="book-paper-grain pointer-events-none absolute inset-0 opacity-45"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0"
                            style={{
                              background:
                                "radial-gradient(ellipse 80% 70% at 74% 22%, rgba(241,237,228,0.14) 0%, transparent 68%)",
                            }}
                          />

                          <div className="relative z-10 pl-3 flex items-center justify-between gap-2">
                            <span
                              className="font-arch font-bold text-[9.5px] uppercase tracking-[0.22em]"
                              style={{ color: book.coverAccent }}
                            >
                              {book.volumeLabel}
                            </span>
                            <span className="font-hero text-[10px] tracking-[0.14em] opacity-75">
                              RoPs
                            </span>
                          </div>

                          <div className="relative z-10 pl-3 flex-1 flex flex-col justify-start pt-6 xl:pt-8 space-y-3.5">
                            <BookCoverEmblem
                              motif={book.motif}
                              color={book.coverAccent}
                              className="w-16 h-13 xl:w-20 xl:h-15 opacity-85 shrink-0"
                            />
                            <div>
                              <h2 className="font-hero uppercase text-[1.28rem] xl:text-[1.48rem] leading-[0.98] tracking-[0.04em]">
                                {book.coverTitle}
                              </h2>
                              <p
                                className="mt-1.5 font-display text-[0.76rem] xl:text-[0.82rem] leading-snug"
                                style={{ color: book.coverAccent }}
                              >
                                {book.coverSubtitle}
                              </p>
                            </div>
                          </div>

                          <div className="relative z-10 pl-3 pt-2.5 border-t border-[#f1ede4]/18 flex items-center justify-between">
                            <span className="font-arch text-[9.5px] uppercase tracking-[0.15em] text-[#f1ede4]/75">
                              {book.pageRangeLabel}
                            </span>
                            <span className="inline-flex items-center gap-1 font-arch font-bold text-[9.5px] uppercase tracking-[0.16em] text-[#f1ede4] group-hover:translate-x-0.5 transition-transform">
                              <BookOpen size={11} aria-hidden="true" />
                              <span>Study</span>
                            </span>
                          </div>
                        </div>
                      </button>

                      {/* Direct PDF Download Link Quietly Grounded Underneath Each Volume */}
                      <a
                        href={book.pdfUrl}
                        download={book.pdfFileName}
                        className="mt-3 inline-flex items-center gap-1.5 font-arch font-semibold text-[10px] uppercase tracking-[0.16em] text-[#5d4546] hover:text-[#4e0b0c] transition-colors"
                      >
                        <Download size={11} aria-hidden="true" />
                        <span>Download PDF</span>
                      </a>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Quiet Desk Footer Cue */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.35, ease: SILK_EASE }}
              className="hidden lg:flex items-center justify-between text-[10.5px] font-arch uppercase tracking-[0.18em] text-[#6a494a]/80 pt-1"
            >
              <span>RNSIT Model United Nations Society</span>
              <span>Click any volume to open in 3D</span>
            </motion.div>
          </div>
        )}

        {/* =============================================================== */}
        {/* STATE B: SELECTED BOOK GLIDES SMOOTHLY TO CENTER & OPENS IN 3D  */}
        {/* =============================================================== */}
        {selectedBook && (
          <div className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-8 flex-1 flex flex-col justify-between gap-2">
            {/* Compact Single-Line Study Bar — Smooth Fade-In + Liquid Active Volume Pill */}
            <div
              className="grid grid-cols-[auto_1fr] md:grid-cols-[1fr_auto_1fr] items-center gap-3 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: showStudyChrome ? 1 : 0,
                transform: showStudyChrome
                  ? "translate3d(0, 0, 0)"
                  : "translate3d(0, -8px, 0)",
              }}
            >
              <button
                type="button"
                onClick={handleBackToShelf}
                className="justify-self-start inline-flex items-center gap-1.5 rounded-full border border-[#4e0b0c]/22 bg-[#f8f4ec]/90 px-3.5 py-1 font-arch font-bold text-[10px] uppercase tracking-[0.18em] text-[#4e0b0c] hover:bg-[#4e0b0c] hover:text-[#f1ede4] transition-colors cursor-pointer"
              >
                <ArrowLeft size={12} aria-hidden="true" />
                <span>All 4 Books</span>
              </button>

              {/* Quick Volume Switcher Dead-Center Over Book Spine */}
              <div
                role="tablist"
                aria-label="Switch volume"
                className="justify-self-end md:justify-self-center inline-flex items-center gap-1 rounded-full bg-[#ded6c6]/85 border border-[#4e0b0c]/14 p-0.5"
              >
                {RESOURCE_BOOKS.map((book) => {
                  const active = book.id === selectedBook.id;
                  return (
                    <button
                      key={book.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSwitchVolume(book.id)}
                      className={`relative rounded-full px-3 py-1 font-arch font-bold text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                        active
                          ? "text-[#f1ede4]"
                          : "text-[#4e0b0c]/80 hover:text-[#4e0b0c]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="study-volume-active-pill"
                          transition={{
                            type: "spring",
                            stiffness: 360,
                            damping: 32,
                            mass: 0.78,
                          }}
                          className="absolute inset-0 rounded-full bg-[#4e0b0c]"
                        />
                      )}
                      <span className="relative z-10">Vol {book.volumeRoman}</span>
                    </button>
                  );
                })}
              </div>

              <span className="hidden md:inline justify-self-end font-arch text-[10px] uppercase tracking-[0.18em] text-[#6a494a]">
                Click pages, margin tabs, or press ← → keys
              </span>
            </div>

            {/* Centerpiece Single-Screen Urbanworks 3D Monograph (Driven by FLIP Flight Wrapper) */}
            <div className="my-auto w-full">
              <div
                ref={stageWrapperRef}
                className="w-full will-change-transform"
              >
                <UrbanworksBookReader
                  key={selectedBook.id}
                  book={selectedBook}
                  autoOpenCover={true}
                  openDelayMs={openDelayMs}
                  forceClosed={isClosingBook}
                  frontCoverRef={closedFrontCoverRef}
                  showControls={showStudyChrome}
                  onSelectBook={handleSwitchVolume}
                  onBackToShelf={handleBackToShelf}
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* COMPACT MAROON & SKY CONFERENCE ARCHIVE LINKS BELOW THE DESK      */}
      {/* ================================================================= */}
      <section
        data-nav-theme="bordeaux"
        className="relative bg-[#3e090a] text-[#f1ede4] py-10 sm:py-12 px-4 sm:px-8 border-t border-[#c8d5de]/18"
      >
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className="lg:col-span-5">
            <span className="inline-block font-arch font-bold text-[10px] uppercase tracking-[0.22em] text-[#c8d5de]">
              Society Archives
            </span>
            <h2 className="mt-1 font-hero uppercase text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[0.95] tracking-[0.04em] text-[#f1ede4]">
              Conference <span className="text-[#c8d5de]">Dossiers</span>
            </h2>
          </div>

          <div className="lg:col-span-7 border-t border-[#f1ede4]/16 divide-y divide-[#f1ede4]/16">
            {conferenceLinks.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="group py-3 flex items-center justify-between gap-4 hover:pl-1.5 transition-all duration-300"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText size={14} className="text-[#c8d5de]/80 shrink-0" aria-hidden="true" />
                  <span className="font-hero uppercase text-sm sm:text-base tracking-[0.03em] text-[#f1ede4] group-hover:text-[#c8d5de] transition-colors truncate">
                    {item.title}
                  </span>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[#f1ede4]/24 px-3 py-0.5 font-arch font-bold text-[10px] uppercase tracking-[0.14em] text-[#f1ede4] group-hover:bg-[#c8d5de] group-hover:text-[#2a1415] group-hover:border-[#c8d5de] transition-colors">
                  <span>Open</span>
                  <ArrowUpRight size={11} aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
