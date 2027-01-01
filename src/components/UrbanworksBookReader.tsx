import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  COMPLETE_COMPENDIUM_PDF,
  type BookPageBlock,
  type BookPageData,
  type ResourceBook,
} from "../data/resourcesBooksData";
import { useIsDesktop } from "../hooks/useIsDesktop";
import {
  clampOpenIndex,
  computeBookCenterShiftPct,
  computeLeafZIndex,
  computeStackThicknessPx,
  getTotalLeaves,
} from "../utils/bookTurnPhysics";

interface UrbanworksBookReaderProps {
  book: ResourceBook;
  /** Opens directly to Spread 1 after arriving smoothly at desk center */
  autoOpenCover?: boolean;
  /** Delay in ms before opening the front cover (synchronized with shelf-to-center flight) */
  openDelayMs?: number;
  /** Smoothly folds the book closed when switching volumes or returning to the 4-book shelf */
  forceClosed?: boolean;
  /** Ref attached to the closed front hardcover face for exact sub-pixel FLIP shelf-to-center flight */
  frontCoverRef?: RefObject<HTMLDivElement | null>;
  /** Hides bottom Prev/Next controls cleanly during shelf-flight / volume-exit transitions */
  showControls?: boolean;
  onSelectBook: (bookId: string) => void;
  onBackToShelf: () => void;
}

/** Fine-art engraved diplomatic emblem rendered on hardcover front/back boards */
export function BookCoverEmblem({
  motif,
  color,
  className = "w-20 h-16",
}: {
  motif: ResourceBook["motif"];
  color: string;
  className?: string;
}) {
  if (motif === "gavel") {
    return (
      <svg viewBox="0 0 120 90" fill="none" className={className} aria-hidden="true">
        <path
          d="M28 52 L66 18 L80 34 L42 68 Z"
          stroke={color}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M22 47 L33 59 M61 13 L72 25 M48 62 L58 72"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path d="M56 44 L96 80" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
        <ellipse cx="48" cy="77" rx="28" ry="5.5" stroke={color} strokeWidth="1.4" />
        <path d="M20 77 L20 82 C20 85.5 76 85.5 76 82 L76 77" stroke={color} strokeWidth="1.3" />
      </svg>
    );
  }
  if (motif === "compass") {
    return (
      <svg viewBox="0 0 120 90" fill="none" className={className} aria-hidden="true">
        <circle cx="60" cy="45" r="32" stroke={color} strokeWidth="1.35" />
        <circle cx="60" cy="45" r="24" stroke={color} strokeWidth="0.95" strokeDasharray="3 4" />
        <path d="M60 9 L66 45 L60 81 L54 45 Z" stroke={color} strokeWidth="1.35" />
        <path d="M24 45 L60 39 L96 45 L60 51 Z" stroke={color} strokeWidth="1.35" />
        <circle cx="60" cy="45" r="3.2" fill={color} />
      </svg>
    );
  }
  if (motif === "quill") {
    return (
      <svg viewBox="0 0 120 90" fill="none" className={className} aria-hidden="true">
        <path
          d="M28 74 C44 52, 62 28, 94 14 C86 38, 72 56, 46 66 L28 74 Z"
          stroke={color}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M22 79 L84 22" stroke={color} strokeWidth="1.35" strokeLinecap="round" />
        <path
          d="M40 77 L96 77 M52 70 L90 70"
          stroke={color}
          strokeWidth="1.15"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 90" fill="none" className={className} aria-hidden="true">
      <circle cx="60" cy="45" r="30" stroke={color} strokeWidth="1.4" />
      <ellipse cx="60" cy="45" rx="15" ry="30" stroke={color} strokeWidth="1.15" />
      <path d="M30 45 L90 45 M34 31 L86 31 M34 59 L86 59" stroke={color} strokeWidth="1.05" />
      <path
        d="M24 58 C20 42, 26 26, 38 18 M96 58 C100 42, 94 26, 82 18"
        stroke={color}
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Delicate full-bleed architectural ink & watercolor backdrop etched subtly onto printed book spreads */
function SpreadWatercolorBackdrop({
  side,
  spreadIndex,
  motif,
}: {
  side: "left" | "right";
  spreadIndex: number;
  motif: ResourceBook["motif"];
}) {
  const isWarm = spreadIndex % 2 === 0;
  const washStyle =
    side === "left"
      ? isWarm
        ? "radial-gradient(ellipse 95% 75% at 80% 85%, rgba(168,125,115,0.14) 0%, rgba(200,213,222,0.12) 48%, transparent 80%)"
        : "radial-gradient(ellipse 90% 75% at 70% 18%, rgba(95,131,158,0.16) 0%, rgba(212,200,178,0.16) 52%, transparent 82%)"
      : isWarm
        ? "radial-gradient(ellipse 95% 75% at 20% 85%, rgba(168,125,115,0.14) 0%, rgba(95,131,158,0.12) 52%, transparent 80%)"
        : "radial-gradient(ellipse 90% 75% at 28% 18%, rgba(95,131,158,0.16) 0%, rgba(135,102,103,0.12) 52%, transparent 82%)";

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0" style={{ background: washStyle }} />
      {/* Subtle Architectural Assembly Rotunda / Crest Linework Along Bottom Gutter */}
      <svg
        viewBox="0 0 360 120"
        fill="none"
        className={`absolute bottom-0 w-full h-[26%] opacity-[0.075] ${
          side === "left" ? "right-0" : "left-0 -scale-x-100"
        }`}
        preserveAspectRatio="none"
      >
        <path
          d="M0 120 C 90 92, 220 70, 360 66"
          stroke={motif === "compass" ? "#3b5b72" : "#4e0b0c"}
          strokeWidth="1.2"
        />
        <path
          d="M40 120 C 130 98, 240 82, 360 78"
          stroke="#5f839e"
          strokeWidth="0.9"
          strokeDasharray="4 5"
        />
        <path
          d="M120 120 C 190 104, 275 94, 360 92"
          stroke="#4e0b0c"
          strokeWidth="0.8"
        />
      </svg>
    </div>
  );
}

/**
 * Pure Printed Art-Book Editorial Typesetting:
 * Zero colored left-border SaaS cards, zero dashboard pills, zero web chrome.
 * Uses open archival paper, crisp hairline rules, 85% printed ink opacity, and clear typographic rhythm.
 */
function PrintedEditorialContent({
  block,
  onJumpSpread,
  onSelectBook,
}: {
  block: BookPageBlock;
  onJumpSpread: (spreadIdx: number) => void;
  onSelectBook: (bookId: string) => void;
}) {
  switch (block.kind) {
    case "intro":
      return (
        <div className="h-full flex flex-col justify-between">
          <div>
            {block.eyebrow && (
              <p className="font-arch font-semibold text-[10px] uppercase tracking-[0.22em] text-[#5f839e] mb-2">
                {block.eyebrow}
              </p>
            )}
            <h2 className="font-display font-bold text-[clamp(1.65rem,2.6vw,2.75rem)] leading-[0.98] tracking-[-0.025em] text-[#2a1415]/88">
              {block.heading}
            </h2>
            <p className="mt-4 font-body font-medium text-[0.86rem] xl:text-[0.94rem] leading-[1.52] text-[#2a1415]/86">
              {block.lead}
            </p>
            {block.body && (
              <p className="mt-3 font-body text-[0.76rem] xl:text-[0.83rem] leading-[1.6] text-[#4b3839]/88">
                {block.body}
              </p>
            )}
          </div>

          {block.footnote && (
            <p className="pt-3 border-t border-[#2a1415]/14 font-serif italic text-[0.82rem] xl:text-[0.9rem] text-[#4e0b0c]/82">
              {block.footnote}
            </p>
          )}
        </div>
      );

    case "toc": {
      const stripStyles = {
        bordeaux:
          "bg-gradient-to-r from-[#5a1618]/22 via-[#8c3d3f]/18 to-[#d8c8bc]/16 border-[#4e0b0c]/20",
        slate:
          "bg-gradient-to-r from-[#3f647f]/22 via-[#6c92ad]/18 to-[#d6e1e8]/16 border-[#3f647f]/22",
        mauve:
          "bg-gradient-to-r from-[#6a494a]/22 via-[#987576]/18 to-[#dfd3cb]/16 border-[#6a494a]/20",
        ink: "bg-gradient-to-r from-[#382022]/20 via-[#6b4d4f]/16 to-[#dfd6cc]/16 border-[#2a1415]/20",
      } as const;
      return (
        <div className="h-full flex flex-col justify-between">
          <div>
            <p className="font-arch font-semibold text-[10px] uppercase tracking-[0.22em] text-[#5f839e] mb-1.5">
              Contents
            </p>
            <h3 className="font-display font-bold text-[1.3rem] xl:text-[1.55rem] leading-tight tracking-[-0.02em] text-[#2a1415]/88 mb-3.5">
              {block.heading}
            </h3>

            {/* Urbanworks-Style Painted Horizontal Chapter Bands */}
            <div className="space-y-2.5">
              {block.items.map((item) => (
                <button
                  key={item.tabLabel}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onJumpSpread(item.targetSpread);
                  }}
                  className={`group w-full text-left rounded-[4px] border px-3.5 py-2.5 transition-all duration-300 hover:translate-x-1 hover:border-[#4e0b0c]/45 cursor-pointer ${stripStyles[item.tone]}`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-display font-semibold text-[0.92rem] xl:text-[1.04rem] leading-tight text-[#2a1415]/90 group-hover:text-[#4e0b0c] transition-colors">
                      {item.title}
                    </span>
                    <span className="font-arch font-semibold text-[10px] tracking-[0.16em] text-[#5f839e] shrink-0">
                      {item.tabLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 font-body text-[0.7rem] xl:text-[0.75rem] text-[#4d3a3b]/85 leading-snug">
                    {item.subtitle}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <p className="font-serif italic text-[0.76rem] text-[#5d4546]/80">
            Select any painted chapter band or recessed margin tab to open that spread.
          </p>
        </div>
      );
    }

    case "cards":
      return (
        <div className="h-full flex flex-col">
          {block.eyebrow && (
            <p className="font-arch font-semibold text-[9.5px] uppercase tracking-[0.2em] text-[#5f839e]">
              {block.eyebrow}
            </p>
          )}
          <h3 className="mt-0.5 font-display font-bold text-[1.28rem] xl:text-[1.52rem] leading-[1.05] tracking-[-0.02em] text-[#2a1415]/88">
            {block.heading}
          </h3>
          {block.intro && (
            <p className="mt-1.5 font-body text-[0.74rem] xl:text-[0.79rem] leading-[1.46] text-[#4f3b3c]/88">
              {block.intro}
            </p>
          )}

          {/* Open Editorial Ruled Paragraphs (ZERO Boxy Cards, ZERO Left Accent Bars!) */}
          <div
            className={`mt-3.5 grid flex-1 content-start ${
              block.columns === 2
                ? "grid-cols-2 gap-x-5 gap-y-3.5"
                : "grid-cols-1 gap-y-3"
            }`}
          >
            {block.items.map((item, idx) => (
              <div
                key={item.title}
                className="pt-2.5 border-t border-[#2a1415]/16"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="font-display font-semibold text-[0.82rem] xl:text-[0.89rem] text-[#4e0b0c]/92 leading-snug">
                    {item.title}
                  </h4>
                  <span className="font-arch text-[9px] tracking-[0.14em] text-[#5f839e]/80 shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>
                <p className="mt-1 font-body text-[0.71rem] xl:text-[0.76rem] leading-[1.5] text-[#2e1b1c]/86">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      );

    case "flow-diagram":
      return (
        <div className="h-full flex flex-col">
          {block.eyebrow && (
            <p className="font-arch font-semibold text-[9.5px] uppercase tracking-[0.2em] text-[#5f839e]">
              {block.eyebrow}
            </p>
          )}
          <h3 className="mt-0.5 font-display font-bold text-[1.32rem] xl:text-[1.54rem] leading-[1.05] tracking-[-0.02em] text-[#2a1415]/88 mb-3">
            {block.heading}
          </h3>

          {/* Printed Architectural Plate Flowchart */}
          <div className="flex flex-col items-center my-auto w-full">
            {block.steps.map((step, i) => (
              <div key={step} className="flex flex-col items-center w-full">
                <div className="w-[58%] text-center border border-[#4e0b0c]/35 bg-[#f8f4eb]/75 py-1.5 px-3 font-hero uppercase text-[0.76rem] xl:text-[0.84rem] tracking-[0.1em] text-[#4e0b0c]">
                  {step}
                </div>
                {i < block.steps.length - 1 && (
                  <span className="h-4 w-px bg-[#4e0b0c]/40" aria-hidden="true" />
                )}
              </div>
            ))}

            <div className="w-[62%] h-3.5 border-x border-t border-[#4e0b0c]/35" aria-hidden="true" />

            <div className="grid grid-cols-2 gap-4 w-full">
              {block.branches.map((branch) => (
                <div
                  key={branch.title}
                  className="border border-[#2a1415]/18 bg-[#f9f5ed]/65 p-2.5"
                >
                  <p className="font-hero uppercase text-[0.72rem] xl:text-[0.78rem] tracking-[0.08em] text-[#4e0b0c] pb-1.5 mb-1.5 border-b border-[#2a1415]/14 text-center">
                    {branch.title}
                  </p>
                  <ul className="space-y-1 font-body text-[0.7rem] xl:text-[0.75rem] text-[#2a1415]/88">
                    {branch.items.map((it) => (
                      <li key={it} className="leading-snug">
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case "motion-flow":
      return (
        <div className="h-full flex flex-col">
          {block.eyebrow && (
            <p className="font-arch font-semibold text-[9.5px] uppercase tracking-[0.2em] text-[#5f839e]">
              {block.eyebrow}
            </p>
          )}
          <h3 className="mt-0.5 font-display font-bold text-[1.24rem] xl:text-[1.44rem] leading-[1.05] tracking-[-0.02em] text-[#2a1415]/88">
            {block.heading}
          </h3>
          <p className="mt-1 font-body text-[0.7rem] xl:text-[0.75rem] leading-[1.42] text-[#4f3b3c]/88">
            {block.intro}
          </p>

          <div className="mt-3 grid grid-cols-12 gap-4 flex-1 items-start">
            <div className="col-span-7 divide-y divide-[#2a1415]/14 border-t border-[#2a1415]/14">
              {block.motions.map((m) => (
                <div key={m.title} className="py-1.5">
                  <p className="font-display font-semibold text-[0.76rem] text-[#4e0b0c]">
                    {m.title}
                  </p>
                  <p className="font-body text-[0.68rem] xl:text-[0.72rem] leading-[1.36] text-[#2e1b1c]/86">
                    {m.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="col-span-5 border border-[#3f647f]/30 bg-[#edf2f5]/55 p-2.5 flex flex-col items-center">
              <span className="font-arch font-bold text-[9px] uppercase tracking-[0.18em] text-[#3f647f] mb-2">
                Sequence
              </span>
              {block.sequence.map((step, idx) => (
                <div key={step} className="w-full flex flex-col items-center">
                  <div className="w-full text-center border-b border-[#3f647f]/18 py-1 font-body text-[0.68rem] xl:text-[0.72rem] text-[#223542]">
                    {step}
                  </div>
                  {idx < block.sequence.length - 1 && (
                    <span className="text-[9px] text-[#5f839e] leading-none my-0.5">↓</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case "comparison":
      return (
        <div className="h-full flex flex-col">
          {block.eyebrow && (
            <p className="font-arch font-semibold text-[9.5px] uppercase tracking-[0.2em] text-[#5f839e]">
              {block.eyebrow}
            </p>
          )}
          <h3 className="mt-0.5 font-display font-bold text-[1.24rem] xl:text-[1.44rem] leading-[1.05] tracking-[-0.02em] text-[#2a1415]/88">
            {block.heading}
          </h3>
          {block.intro && (
            <p className="mt-1 font-body text-[0.71rem] xl:text-[0.76rem] leading-[1.44] text-[#4f3b3c]/88">
              {block.intro}
            </p>
          )}

          <div className="mt-3 grid grid-cols-2 gap-5 flex-1 border-t border-[#2a1415]/16 pt-3">
            <div>
              <h4 className="min-h-[3.2em] flex items-end font-display font-semibold text-[0.76rem] xl:text-[0.82rem] leading-snug text-[#4e0b0c] pb-1.5 mb-2 border-b border-[#4e0b0c]/22">
                {block.leftTitle}
              </h4>
              <ul className="space-y-1.5 font-body text-[0.69rem] xl:text-[0.74rem] leading-[1.44] text-[#2e1b1c]/88">
                {block.leftPoints.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>

            <div className="pl-4 border-l border-[#2a1415]/12">
              <h4 className="min-h-[3.2em] flex items-end font-display font-semibold text-[0.76rem] xl:text-[0.82rem] leading-snug text-[#2f5168] pb-1.5 mb-2 border-b border-[#5f839e]/28">
                {block.rightTitle}
              </h4>
              <ul className="space-y-1.5 font-body text-[0.69rem] xl:text-[0.74rem] leading-[1.44] text-[#243744]/90">
                {block.rightPoints.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      );

    case "verbatim":
      return (
        <div className="h-full flex flex-col">
          {block.eyebrow && (
            <p className="font-arch font-semibold text-[9.5px] uppercase tracking-[0.2em] text-[#5f839e]">
              {block.eyebrow}
            </p>
          )}
          <h3 className="mt-0.5 font-display font-bold text-[1.22rem] xl:text-[1.42rem] leading-[1.05] tracking-[-0.02em] text-[#2a1415]/88">
            {block.heading}
          </h3>
          <p className="mt-1 font-body text-[0.7rem] xl:text-[0.75rem] text-[#4f3b3c]/88">
            {block.intro}
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2 flex-1 content-start">
            {block.templates.map((tpl) => (
              <div key={tpl.label} className="pt-1.5 border-t border-[#2a1415]/15">
                <p className="font-arch font-bold text-[8.5px] uppercase tracking-[0.15em] text-[#4e0b0c]">
                  {tpl.label}
                </p>
                <p className="mt-0.5 font-serif italic text-[0.71rem] xl:text-[0.76rem] leading-[1.34] text-[#2a1415]/88">
                  "{tpl.quote}"
                </p>
              </div>
            ))}
          </div>
        </div>
      );

    case "resolution-sample":
      return (
        <div className="h-full flex flex-col">
          {block.eyebrow && (
            <p className="font-arch font-semibold text-[9.5px] uppercase tracking-[0.2em] text-[#5f839e]">
              {block.eyebrow}
            </p>
          )}
          <h3 className="mt-0.5 font-display font-bold text-[1.18rem] xl:text-[1.36rem] leading-[1.05] tracking-[-0.02em] text-[#2a1415]/88 mb-2">
            {block.heading}
          </h3>

          <div className="flex-1 border border-[#2a1415]/16 bg-[#faf7ef]/75 p-3 space-y-2 text-[0.67rem] xl:text-[0.72rem] leading-[1.42] font-body text-[#2a1415]/90 overflow-hidden">
            <div className="space-y-1">
              {block.preambs.map((cl) => (
                <p key={cl.verb}>
                  <span className="italic underline decoration-[#4e0b0c]/55 font-medium text-[#4e0b0c]">
                    {cl.verb}
                  </span>{" "}
                  {cl.text}
                </p>
              ))}
            </div>
            <div className="pt-1.5 border-t border-[#2a1415]/14 space-y-1">
              {block.operatives.map((cl) => (
                <p key={cl.num}>
                  <span className="font-semibold text-[#4e0b0c] mr-1">{cl.num}</span>
                  <span className="italic font-semibold text-[#2d4e65]">{cl.verb}</span>{" "}
                  {cl.text}
                </p>
              ))}
            </div>
          </div>
        </div>
      );

    case "voting":
      return (
        <div className="h-full flex flex-col justify-between gap-2.5">
          <div>
            {block.eyebrow && (
              <p className="font-arch font-semibold text-[9.5px] uppercase tracking-[0.2em] text-[#5f839e]">
                {block.eyebrow}
              </p>
            )}
            <h3 className="mt-0.5 font-display font-bold text-[1.28rem] xl:text-[1.48rem] leading-[1.05] tracking-[-0.02em] text-[#2a1415]/88 mb-3">
              {block.heading}
            </h3>

            <div className="space-y-3 border-t border-[#2a1415]/16 pt-2.5">
              {block.rules.map((r) => (
                <div key={r.title} className="pb-2.5 border-b border-[#2a1415]/12 last:border-b-0">
                  <h4 className="font-display font-semibold text-[0.82rem] text-[#4e0b0c]">
                    {r.title}
                  </h4>
                  <p className="mt-0.5 font-body text-[0.72rem] xl:text-[0.77rem] leading-[1.48] text-[#2a1415]/88">
                    {r.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="font-arch font-semibold text-[9.5px] uppercase tracking-[0.18em] text-[#5f839e] mb-2">
              Roll Call Options
            </p>
            <div className="grid grid-cols-3 border-t border-l border-[#2a1415]/20">
              {block.rollCallOptions.map((opt) => (
                <span
                  key={opt}
                  className="text-center border-r border-b border-[#2a1415]/20 bg-[#f8f4eb]/75 px-2 py-1.5 font-serif italic font-semibold text-[0.74rem] text-[#4e0b0c]"
                >
                  {opt}
                </span>
              ))}
            </div>
          </div>
        </div>
      );

    case "takeaway":
      return (
        <div className="h-full flex flex-col justify-between">
          <div>
            {block.eyebrow && (
              <p className="font-arch font-semibold text-[10px] uppercase tracking-[0.22em] text-[#5f839e] mb-2">
                {block.eyebrow}
              </p>
            )}
            <h3 className="font-display font-bold text-[1.5rem] xl:text-[1.95rem] leading-[0.98] tracking-[-0.025em] text-[#2a1415]/88">
              {block.heading}
            </h3>
            <blockquote className="mt-4 font-serif italic text-[1rem] xl:text-[1.15rem] leading-[1.45] text-[#4e0b0c]">
              "{block.quote}"
            </blockquote>
            <p className="mt-3 font-body text-[0.76rem] xl:text-[0.82rem] leading-[1.6] text-[#4b3839]/90">
              {block.body}
            </p>
          </div>

          <p className="pt-3 border-t border-[#2a1415]/16 font-hero uppercase text-[0.8rem] tracking-[0.2em] text-[#2a1415]/80">
            {block.motto}
          </p>
        </div>
      );

    case "download-sheet":
      return (
        <div className="h-full flex flex-col justify-center">
          {/* Exact Urbanworks Paper-Clipped Ruled Stationery Sheet */}
          <div className="relative bg-[#fbf8f2] border border-[#2a1415]/18 p-4 xl:p-5 shadow-[0_14px_28px_-14px_rgba(42,20,21,0.28)]">
            <svg
              viewBox="0 0 28 52"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -top-4 left-5 w-5 h-10 text-[#6a494a]"
            >
              <path
                d="M10 38 V12 C10 6 19 6 19 12 V42 C19 48 6 48 6 40 V15 C6 11 14 11 14 15 V35"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>

            <div className="pt-2">
              <h3 className="font-display italic font-semibold text-[1.18rem] xl:text-[1.35rem] leading-tight text-[#2a1415]/90">
                {block.heading}
              </h3>
              <p className="mt-1 font-body text-[0.72rem] xl:text-[0.77rem] leading-[1.45] text-[#5d4546]">
                {block.subtitle}
              </p>

              {/* Ruled Architectural Stationery Ledger */}
              <div className="mt-3 border-t-2 border-[#2a1415]/75 divide-y divide-[#2a1415]/20 text-[0.7rem] xl:text-[0.74rem] font-body text-[#2a1415]">
                <div className="py-1.5 flex items-center justify-between gap-2">
                  <span className="font-arch uppercase text-[9px] tracking-[0.16em] text-[#6a494a]">
                    Edition
                  </span>
                  <span>{block.fileLabel}</span>
                </div>
                {block.highlights.map((h, i) => (
                  <div key={h} className="py-1.5 flex items-baseline gap-2.5">
                    <span className="font-arch text-[9px] tracking-[0.14em] text-[#5f839e] shrink-0">
                      0{i + 1}
                    </span>
                    <span className="leading-snug">{h}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                {block.nextBookId && block.nextBookTitle ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectBook(block.nextBookId!);
                    }}
                    className="font-arch font-semibold text-[9.5px] uppercase tracking-[0.14em] text-[#5f839e] hover:text-[#4e0b0c] transition-colors cursor-pointer"
                  >
                    {block.nextBookTitle} →
                  </button>
                ) : (
                  <a
                    href={COMPLETE_COMPENDIUM_PDF.pdfUrl}
                    download={COMPLETE_COMPENDIUM_PDF.fileName}
                    onClick={(e) => e.stopPropagation()}
                    className="font-arch font-semibold text-[9.5px] uppercase tracking-[0.14em] text-[#5f839e] hover:text-[#4e0b0c] transition-colors"
                  >
                    All 4 Volumes PDF
                  </a>
                )}

                <a
                  href={block.pdfUrl}
                  download={block.fileName}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1.5 bg-[#4e0b0c] text-[#f1ede4] hover:bg-[#274357] px-3.5 py-1.5 font-arch font-bold text-[10px] uppercase tracking-[0.16em] transition-colors"
                >
                  <Download size={11} aria-hidden="true" />
                  <span>Download</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      );
  }
}

/**
 * Authentic Urbanworks Printed Paper Page:
 * - Rounded OUTER corners only (`10px`), sharp `0px` at center spine
 * - 7.5% reserved outer margin column housing RECESSED DIE-CUT OVAL TABS (never floating outside boxes!)
 * - Recessed die-cut top-left `rnsit munsoc` capsule & top-right `download pdf` capsule
 * - Zero web chrome, zero folio clutter
 */
function PrintedMonographPage({
  side,
  page,
  spreadIndex,
  book,
  onJumpSpread,
  onSelectBook,
  onTurnPage,
}: {
  side: "left" | "right";
  page: BookPageData;
  spreadIndex: number;
  book: ResourceBook;
  onJumpSpread: (spreadIdx: number) => void;
  onSelectBook: (bookId: string) => void;
  onTurnPage: () => void;
}) {
  const tabSpreads = book.spreads.slice(1); // Spreads 1..N-1 get recessed margin tabs!

  const tabTint = (idx: number) => {
    const tints = [
      "bg-gradient-to-b from-[#d9c7be]/80 to-[#e7ddd2]/85",
      "bg-gradient-to-b from-[#c4d4df]/85 to-[#dde7ed]/85",
      "bg-gradient-to-b from-[#d7cbc6]/80 to-[#ebe3d9]/85",
      "bg-gradient-to-b from-[#c9d3db]/85 to-[#e5dfd4]/85",
      "bg-gradient-to-b from-[#d8c4c4]/80 to-[#e9e0d5]/85",
    ];
    return tints[idx % tints.length];
  };

  return (
    <div
      onClick={onTurnPage}
      className={`relative w-full h-full bg-[#f5f0e4] text-[#2a1415] cursor-pointer overflow-hidden ${
        side === "left"
          ? "rounded-tl-[10px] rounded-bl-[10px]"
          : "rounded-tr-[10px] rounded-br-[10px]"
      }`}
    >
      {/* Subtle Paper Grain + Spread Watercolor Wash */}
      <div aria-hidden="true" className="book-paper-grain pointer-events-none absolute inset-0" />
      <SpreadWatercolorBackdrop side={side} spreadIndex={spreadIndex} motif={book.motif} />

      {/* Authentic Spine Fold Gutter Shading */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            side === "left"
              ? "linear-gradient(to left, rgba(42,20,21,0.16) 0%, rgba(42,20,21,0.05) 3.5%, rgba(255,252,246,0.12) 6%, rgba(42,20,21,0) 15%)"
              : "linear-gradient(to right, rgba(42,20,21,0.18) 0%, rgba(255,252,246,0.28) 2.2%, rgba(42,20,21,0.06) 5.5%, rgba(42,20,21,0) 16%)",
        }}
      />

      {/* RECESSED DIE-CUT MARGIN INDEX TABS (Strictly INSIDE the 7.5% Outer Page Margin!) */}
      <div
        className={`absolute top-[15%] bottom-[13%] w-[7.5%] z-30 flex flex-col justify-start gap-2.5 items-center ${
          side === "left" ? "left-0" : "right-0"
        }`}
      >
        {tabSpreads.map((sp, i) => {
          const targetSpreadIdx = i + 1;
          const isCurrent = targetSpreadIdx === spreadIndex;
          const isFuture = targetSpreadIdx > spreadIndex;
          const isPast = targetSpreadIdx < spreadIndex;

          // Physical Urbanworks rule with FIXED vertical die-cut slot preservation:
          // - On RIGHT page: show current (flat printed ink) and future (recessed die-cut window); preserve spacer for past slots so tabs never jump vertically!
          // - On LEFT page: show current (flat printed ink) and past (recessed die-cut window); preserve spacer for future slots.
          if ((side === "right" && isPast) || (side === "left" && isFuture)) {
            return (
              <span
                key={sp.id}
                aria-hidden="true"
                className="w-[66%] min-h-[60px] py-2 pointer-events-none"
              />
            );
          }

          if (isCurrent) {
            return (
              <span
                key={sp.id}
                className="min-h-[60px] py-2 flex items-center justify-center font-arch font-bold text-[8.5px] uppercase tracking-[0.14em] text-[#4e0b0c]/75 select-none"
                style={{
                  writingMode: "vertical-rl",
                  transform: side === "left" ? "rotate(180deg)" : undefined,
                }}
              >
                {sp.tabLabel}
              </span>
            );
          }

          return (
            <button
              key={sp.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onJumpSpread(targetSpreadIdx);
              }}
              title={`Open ${sp.tabLabel}`}
              className={`book-diecut-tab group w-[66%] min-h-[60px] py-2 rounded-full ${tabTint(
                i
              )} flex items-center justify-center transition-transform duration-300 hover:scale-[1.04] cursor-pointer`}
            >
              <span
                className="font-arch font-bold text-[8.5px] uppercase tracking-[0.13em] text-[#2a1415]/82 group-hover:text-[#4e0b0c]"
                style={{
                  writingMode: "vertical-rl",
                  transform: side === "left" ? "rotate(180deg)" : undefined,
                }}
              >
                {sp.tabLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* INNER PRINTED TYPE AREA (Reserving 7.5% Outer Margin for Die-Cut Tabs!) */}
      <div
        className={`relative z-20 h-full flex flex-col justify-between pt-[4.4%] pb-[3.2%] ${
          side === "left" ? "pl-[9.5%] pr-[6.2%]" : "pl-[6.2%] pr-[9.5%]"
        }`}
      >
        {/* Top Symmetrical Recessed Capsule Windows: `rnsit munsoc` (Left) | `download pdf` (Right) */}
        <div
          className={`flex items-center pb-3 ${
            side === "left" ? "justify-start" : "justify-end"
          }`}
        >
          {side === "left" ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onJumpSpread(0);
              }}
              title="Return to Table of Contents"
              className="book-recessed-pill rounded-full bg-[#ebe4d6]/90 px-3.5 py-1 font-hero uppercase text-[10px] tracking-[0.14em] text-[#4e0b0c] opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
            >
              rnsit munsoc
            </button>
          ) : (
            <a
              href={book.pdfUrl}
              download={book.pdfFileName}
              onClick={(e) => e.stopPropagation()}
              title={`Download ${book.coverTitle} PDF`}
              className="book-recessed-pill inline-flex items-center gap-1.5 rounded-full bg-[#ebe4d6]/90 px-3.5 py-1 font-arch font-bold text-[9.5px] uppercase tracking-[0.16em] text-[#4e0b0c] hover:text-[#274357] transition-colors"
            >
              <Download size={10} aria-hidden="true" />
              <span>download pdf</span>
            </a>
          )}
        </div>

        {/* Printed Editorial Body */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <PrintedEditorialContent
            block={page.block}
            onJumpSpread={onJumpSpread}
            onSelectBook={onSelectBook}
          />
        </div>

        {/* Quiet Zero-Padded Printed Folio Number Only */}
        <div
          className={`pt-2 flex items-center ${
            side === "left" ? "justify-start" : "justify-end"
          }`}
        >
          <span className="font-arch font-semibold text-[10.5px] tracking-[0.12em] text-[#2a1415]/68">
            {page.pageNumber}
          </span>
        </div>
      </div>
    </div>
  );
}

export function UrbanworksBookReader({
  book,
  autoOpenCover = false,
  openDelayMs = 680,
  forceClosed = false,
  frontCoverRef,
  showControls = true,
  onSelectBook,
  onBackToShelf,
}: UrbanworksBookReaderProps) {
  const isDesktop = useIsDesktop();
  const spreadCount = book.spreads.length;
  const totalLeaves = getTotalLeaves(spreadCount);

  // Strictly click + keyboard driven (NO scroll hijacking!)
  const [openIndex, setOpenIndex] = useState(0);
  const [activeTurningLeaf, setActiveTurningLeaf] = useState<number | null>(null);
  const [mobilePageIdx, setMobilePageIdx] = useState(0);

  const turnTimerRef = useRef<number | null>(null);
  const cascadeTimersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    if (turnTimerRef.current !== null) {
      window.clearTimeout(turnTimerRef.current);
      turnTimerRef.current = null;
    }
    cascadeTimersRef.current.forEach((id) => window.clearTimeout(id));
    cascadeTimersRef.current = [];
  }, []);

  const turnToIndex = useCallback(
    (rawTarget: number) => {
      const target = clampOpenIndex(rawTarget, spreadCount);
      clearTimers();

      setOpenIndex((current) => {
        if (target === current) return current;
        const step = target > current ? 1 : -1;
        const steps = Math.abs(target - current);

        if (steps === 1) {
          const turning = step > 0 ? current : current - 1;
          setActiveTurningLeaf(turning);
          turnTimerRef.current = window.setTimeout(() => {
            setActiveTurningLeaf(null);
          }, 980);
          return target;
        }

        // Smooth Urbanworks overlapping leaf cascade when jumping via Contents or recessed side tabs
        let cur = current;
        for (let s = 0; s < steps; s++) {
          const nextVal = cur + step;
          const turning = step > 0 ? cur : cur - 1;
          const tId = window.setTimeout(() => {
            setActiveTurningLeaf(turning);
            setOpenIndex(nextVal);
          }, s * 105);
          cascadeTimersRef.current.push(tId);
          cur = nextVal;
        }
        turnTimerRef.current = window.setTimeout(() => {
          setActiveTurningLeaf(null);
        }, steps * 105 + 980);
        return current;
      });
    },
    [clearTimers, spreadCount]
  );

  // Start closed on cover while gliding smoothly to center, then swing front cover open cleanly!
  useEffect(() => {
    clearTimers();
    setOpenIndex(0);
    setActiveTurningLeaf(null);
    setMobilePageIdx(0);

    if (autoOpenCover && !forceClosed) {
      const openDelay = window.setTimeout(() => {
        turnToIndex(1);
      }, openDelayMs);
      return () => window.clearTimeout(openDelay);
    }
  }, [book.id, autoOpenCover, openDelayMs, clearTimers, turnToIndex]);

  // Smoothly close the active cover before gliding out on volume switch or return to shelf
  useEffect(() => {
    if (!forceClosed) return;
    clearTimers();
    setOpenIndex((current) => {
      if (current === 0 || current === totalLeaves) return current;
      // Fold cleanly toward the nearest cover without multi-page flutter
      const target = current >= spreadCount ? totalLeaves : 0;
      const turning = target === 0 ? 0 : totalLeaves - 1;
      setActiveTurningLeaf(turning);
      return target;
    });
  }, [forceClosed, clearTimers, spreadCount, totalLeaves]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  // Keyboard Left / Right / Escape controls (Zero scroll-wheel hijacking!)
  useEffect(() => {
    if (forceClosed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        turnToIndex(openIndex + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        turnToIndex(openIndex - 1);
      } else if (e.key === "Escape") {
        onBackToShelf();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openIndex, forceClosed, turnToIndex, onBackToShelf]);

  const mobilePages = useMemo(() => {
    const arr: Array<{ kind: "cover" } | { kind: "page"; page: BookPageData; spreadIdx: number }> = [
      { kind: "cover" },
    ];
    book.spreads.forEach((sp, sIdx) => {
      arr.push({ kind: "page", page: sp.left, spreadIdx: sIdx });
      arr.push({ kind: "page", page: sp.right, spreadIdx: sIdx });
    });
    return arr;
  }, [book.spreads]);

  const shiftPct = computeBookCenterShiftPct(openIndex, spreadCount);
  const stackThickness = computeStackThicknessPx(openIndex, spreadCount);
  const isClosedFront = openIndex === 0;
  const isClosedBack = openIndex === totalLeaves;
  const hasLeftInnerStack = openIndex >= 2 && !isClosedFront && !isClosedBack;
  const hasRightInnerStack = openIndex >= 1 && openIndex <= spreadCount - 1;

  return (
    <div className="w-full flex flex-col items-center">
      {/* ================================================================= */}
      {/* CONDITIONAL DESKTOP 3D BOOK vs MOBILE READER (cuts DOM by 50%!)   */}
      {/* ================================================================= */}
      {isDesktop ? (
      <div className="flex flex-col items-center justify-center w-full select-none">
        <div
          className="relative flex items-center justify-center"
          style={{
            width: "min(90vw, calc((100svh - 11.4rem) * 1.6865))",
            aspectRatio: "1.6865 / 1",
            perspective: "2600px",
          }}
        >
          {/* Shifting Hardcover Book Assembly (-25% Closed Front -> 0% Open Spread -> +25% Closed Back) */}
          <div
            className="relative w-full h-full will-change-transform transition-transform duration-[980ms] ease-[cubic-bezier(0.28,0.76,0.22,1)]"
            style={{
              transformStyle: "preserve-3d",
              transform: `translate3d(${shiftPct}%, 0, 0) scale(${
                isClosedFront || isClosedBack ? 0.92 : 1
              })`,
            }}
          >
            {/* PHYSICALLY SPLIT DESK CAST SHADOWS — Zero Ghost Board Shadows on Empty Desk Halves! */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[1.2%] bottom-[-1.2%] left-0 w-1/2 rounded-l-[4px]"
              style={{
                opacity: isClosedFront ? 0 : 1,
                transition: isClosedFront
                  ? "opacity 220ms ease-out"
                  : "opacity 420ms ease-out 360ms",
                boxShadow:
                  "8px 24px 48px -14px rgba(42, 20, 21, 0.30), 2px 10px 20px -10px rgba(42, 20, 21, 0.20)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[1.2%] bottom-[-1.2%] right-0 w-1/2 rounded-r-[4px]"
              style={{
                opacity: isClosedBack ? 0 : 1,
                transition: isClosedBack
                  ? "opacity 200ms ease-out"
                  : "opacity 420ms ease-out 320ms",
                boxShadow:
                  "14px 24px 48px -14px rgba(42, 20, 21, 0.32), 4px 10px 20px -10px rgba(42, 20, 21, 0.22)",
              }}
            />

            {/* INNER PAGE-BLOCK STAGE (Hardcover Board Overhang Is Physically Mounted on Cover Leaves!) */}
            <div
              className="absolute"
              style={{
                top: "2.2%",
                bottom: "2.2%",
                left: "2.4%",
                right: "2.4%",
                transformStyle: "preserve-3d",
              }}
            >
              {/* Stepped Left Paper Fore-Edge Stack — Strictly Visible Only When Left Inner Pages Exist */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[3px] bottom-[3px] rounded-l-[3px] border-y border-l border-[#4e0b0c]/18 transition-opacity duration-300"
                style={{
                  left: `-${Math.min(6, Math.max(2, stackThickness.leftPx))}px`,
                  width: `${Math.min(6, Math.max(2, stackThickness.leftPx))}px`,
                  opacity: hasLeftInnerStack ? 1 : 0,
                  background:
                    "repeating-linear-gradient(to right, #e5dece 0px, #f7f3ea 1px, #d4cab7 2px)",
                }}
              />

              {/* Stepped Right Paper Fore-Edge Stack — Strictly Hidden Before Back Cover Closes! */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[3px] bottom-[3px] rounded-r-[3px] border-y border-r border-[#4e0b0c]/18 transition-opacity duration-200"
                style={{
                  right: `-${Math.min(6, Math.max(2, stackThickness.rightPx))}px`,
                  width: `${Math.min(6, Math.max(2, stackThickness.rightPx))}px`,
                  opacity: hasRightInnerStack ? 1 : 0,
                  background:
                    "repeating-linear-gradient(to left, #e5dece 0px, #f7f3ea 1px, #d4cab7 2px)",
                }}
              />

              {/* HINGED 3D DOUBLE-SIDED LEAVES */}
              {Array.from({ length: totalLeaves }).map((_, leafIdx) => {
                const isTurned = leafIdx < openIndex;
                const zIndex = computeLeafZIndex(
                  leafIdx,
                  openIndex,
                  totalLeaves,
                  activeTurningLeaf
                );

                const isFrontCover = leafIdx === 0;
                const isBackCover = leafIdx === totalLeaves - 1;
                const frontRightPage = !isFrontCover ? book.spreads[leafIdx - 1]?.right : null;
                const backLeftPage = !isBackCover ? book.spreads[leafIdx]?.left : null;

                // Only promote active/adjacent/turning leaves to GPU layers; keep buried leaves hidden
                const distFromOpen = Math.abs(leafIdx - openIndex);
                const isActiveOrTurning = distFromOpen <= 1 || leafIdx === activeTurningLeaf;
                const isVisibleLeaf =
                  distFromOpen <= 2 ||
                  leafIdx === activeTurningLeaf ||
                  isFrontCover ||
                  isBackCover;

                return (
                  <div
                    key={`${book.id}-leaf-${leafIdx}`}
                    className={`absolute left-1/2 ${isActiveOrTurning ? "will-change-transform" : ""}`}
                    style={{
                      top: isFrontCover || isBackCover ? "-2.3%" : "0%",
                      bottom: isFrontCover || isBackCover ? "-2.3%" : "0%",
                      width: isFrontCover || isBackCover ? "52.5%" : "50%",
                      transformOrigin: "left center",
                      transformStyle: "preserve-3d",
                      zIndex,
                      visibility: isVisibleLeaf ? "visible" : "hidden",
                      transform: isTurned ? "rotateY(-180deg)" : "rotateY(0deg)",
                      transition: "transform 980ms cubic-bezier(0.28, 0.76, 0.22, 1)",
                    }}
                  >
                    {/* FRONT FACE OF LEAF (RIGHT SIDE WHEN UNTURNED) */}
                    <div
                      className="absolute inset-0"
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                      }}
                    >
                      {isFrontCover ? (
                        <div
                          ref={frontCoverRef}
                          onClick={() => turnToIndex(1)}
                          style={{ backgroundColor: book.coverBg, color: book.coverInk }}
                          className="group relative w-full h-full rounded-r-[4px] rounded-l-[2px] overflow-hidden cursor-pointer border border-white/12 flex flex-col justify-between p-8 xl:p-10"
                        >
                          {/* Embossed Cloth Spine Hinge Groove */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 w-7"
                            style={{
                              background:
                                "linear-gradient(to right, rgba(0,0,0,0.34) 0%, rgba(255,255,255,0.09) 38%, rgba(0,0,0,0.22) 55%, rgba(255,255,255,0.06) 66%, transparent 100%)",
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
                                "radial-gradient(ellipse 80% 70% at 72% 24%, rgba(241,237,228,0.14) 0%, transparent 68%)",
                            }}
                          />

                          <div className="relative z-10 pl-4 flex items-center justify-between">
                            <span
                              className="font-arch font-bold text-[10.5px] uppercase tracking-[0.24em]"
                              style={{ color: book.coverAccent }}
                            >
                              RNSIT MUNSOC
                            </span>
                            <span className="font-hero text-xs tracking-[0.16em] opacity-85">
                              {book.volumeLabel}
                            </span>
                          </div>

                          <div className="relative z-10 pl-4 my-auto space-y-4">
                            <BookCoverEmblem
                              motif={book.motif}
                              color={book.coverAccent}
                              className="w-24 h-18 opacity-85"
                            />
                            <div>
                              <h2 className="font-hero uppercase text-[clamp(1.85rem,3vw,3rem)] leading-[0.95] tracking-[0.04em]">
                                {book.coverTitle}
                              </h2>
                              <p
                                className="mt-2 font-display text-sm xl:text-base leading-snug"
                                style={{ color: book.coverAccent }}
                              >
                                {book.coverSubtitle}
                              </p>
                            </div>
                            <p className="font-serif italic text-xs xl:text-sm text-[#f1ede4]/80">
                              {book.coverTagline}
                            </p>
                          </div>

                          <div className="relative z-10 pl-4 pt-3.5 border-t border-[#f1ede4]/18 flex items-center justify-between">
                            <span className="font-arch text-[10px] uppercase tracking-[0.18em] text-[#f1ede4]/78">
                              {book.pageRangeLabel}
                            </span>
                            <span className="font-arch font-bold text-[10px] uppercase tracking-[0.18em] text-[#f1ede4] group-hover:translate-x-1 transition-transform">
                              Click to open →
                            </span>
                          </div>
                        </div>
                      ) : (
                        frontRightPage && (
                          <div
                            className={`w-full h-full ${
                              isBackCover ? "rounded-r-[4px] bg-[#ddd4c5]" : ""
                            }`}
                            style={{
                              paddingTop: isBackCover ? "2.3%" : 0,
                              paddingBottom: isBackCover ? "2.3%" : 0,
                              paddingRight: isBackCover ? "4.7%" : 0,
                              boxShadow: isBackCover
                                ? "inset 0 0 0 1px rgba(42,20,21,0.14), inset 10px 0 18px -10px rgba(42,20,21,0.16)"
                                : undefined,
                            }}
                          >
                            <PrintedMonographPage
                              side="right"
                              page={frontRightPage}
                              spreadIndex={leafIdx - 1}
                              book={book}
                              onJumpSpread={(sIdx) => turnToIndex(sIdx + 1)}
                              onSelectBook={onSelectBook}
                              onTurnPage={() => turnToIndex(leafIdx + 1)}
                            />
                          </div>
                        )
                      )}
                    </div>

                    {/* BACK FACE OF LEAF (LEFT SIDE ONCE TURNED) */}
                    <div
                      className="absolute inset-0"
                      style={{
                        transform: "rotateY(180deg)",
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                      }}
                    >
                      {isBackCover ? (
                        <div
                          onClick={() => turnToIndex(totalLeaves - 1)}
                          style={{ backgroundColor: book.coverBg, color: book.coverInk }}
                          className="relative w-full h-full rounded-l-[4px] rounded-r-[2px] overflow-hidden cursor-pointer border border-white/12 flex flex-col justify-between p-8 xl:p-10"
                        >
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 right-0 w-7"
                            style={{
                              background:
                                "linear-gradient(to left, rgba(0,0,0,0.34) 0%, rgba(255,255,255,0.09) 38%, rgba(0,0,0,0.22) 55%, transparent 100%)",
                            }}
                          />
                          <div
                            aria-hidden="true"
                            className="book-paper-grain pointer-events-none absolute inset-0 opacity-45"
                          />

                          <div className="relative z-10 pr-4 flex items-center justify-between">
                            <span
                              className="font-arch font-bold text-[10.5px] uppercase tracking-[0.22em]"
                              style={{ color: book.coverAccent }}
                            >
                              {book.volumeLabel} Complete
                            </span>
                            <span className="font-hero text-xs tracking-[0.16em] opacity-75">
                              RNSIT MUNSOC
                            </span>
                          </div>

                          <div className="relative z-10 pr-4 my-auto flex flex-col items-center text-center gap-3.5">
                            <BookCoverEmblem
                              motif={book.motif}
                              color={book.coverAccent}
                              className="w-24 h-18 opacity-85"
                            />
                            <h3 className="font-hero uppercase text-2xl xl:text-3xl tracking-[0.06em]">
                              {book.coverTitle}
                            </h3>
                            <p className="font-body text-xs xl:text-sm text-[#f1ede4]/80 max-w-xs">
                              Download the official PDF or return to the shelf to open another volume.
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                              <a
                                href={book.pdfUrl}
                                download={book.pdfFileName}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#f1ede4] text-[#4e0b0c] hover:bg-[#c8d5de] px-4 py-1.5 font-arch font-bold text-[10px] uppercase tracking-[0.15em] transition-colors"
                              >
                                <Download size={12} aria-hidden="true" />
                                <span>Download PDF</span>
                              </a>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onBackToShelf();
                                }}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#f1ede4]/32 px-4 py-1.5 font-arch font-bold text-[10px] uppercase tracking-[0.15em] text-[#f1ede4] hover:bg-[#f1ede4]/12 transition-colors cursor-pointer"
                              >
                                <span>All 4 Books</span>
                              </button>
                            </div>
                          </div>

                          <div className="relative z-10 pr-4 pt-3 border-t border-[#f1ede4]/16 flex items-center justify-between text-[10px] font-arch uppercase tracking-[0.16em] text-[#f1ede4]/72">
                            <span>← Click to reopen</span>
                            <span>RNS Institute of Technology</span>
                          </div>
                        </div>
                      ) : (
                        backLeftPage && (
                          <div
                            className={`w-full h-full ${
                              isFrontCover ? "rounded-l-[4px] bg-[#ddd4c5]" : ""
                            }`}
                            style={{
                              paddingTop: isFrontCover ? "2.3%" : 0,
                              paddingBottom: isFrontCover ? "2.3%" : 0,
                              paddingLeft: isFrontCover ? "4.7%" : 0,
                              boxShadow: isFrontCover
                                ? "inset 0 0 0 1px rgba(42,20,21,0.14), inset -10px 0 18px -10px rgba(42,20,21,0.16)"
                                : undefined,
                            }}
                          >
                            <PrintedMonographPage
                              side="left"
                              page={backLeftPage}
                              spreadIndex={leafIdx}
                              book={book}
                              onJumpSpread={(sIdx) => turnToIndex(sIdx + 1)}
                              onSelectBook={onSelectBook}
                              onTurnPage={() => turnToIndex(leafIdx)}
                            />
                          </div>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Minimal Quiet Bottom Turn Bar (Fades In Smoothly Once Book Settles at Center!) */}
        <div
          className="mt-3 flex items-center justify-center gap-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            opacity: showControls && !forceClosed ? 1 : 0,
            transform: showControls && !forceClosed ? "translate3d(0, 0, 0)" : "translate3d(0, 8px, 0)",
            pointerEvents: showControls && !forceClosed ? "auto" : "none",
          }}
        >
          <button
            type="button"
            disabled={openIndex === 0}
            onClick={() => turnToIndex(openIndex - 1)}
            aria-label="Turn to previous spread"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#4e0b0c]/20 bg-[#f8f4ec]/90 px-3.5 py-1 font-arch font-bold text-[10px] uppercase tracking-[0.16em] text-[#4e0b0c] hover:bg-[#4e0b0c] hover:text-[#f1ede4] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ArrowLeft size={12} aria-hidden="true" />
            <span>Prev</span>
          </button>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalLeaves + 1 }).map((_, idx) => {
              const active = idx === openIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => turnToIndex(idx)}
                  aria-label={
                    idx === 0
                      ? "Front cover"
                      : idx === totalLeaves
                        ? "Back cover"
                        : `Open spread ${idx}`
                  }
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    active ? "w-6 bg-[#4e0b0c]" : "w-1.5 bg-[#4e0b0c]/25 hover:bg-[#5f839e]"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            disabled={openIndex === totalLeaves}
            onClick={() => turnToIndex(openIndex + 1)}
            aria-label="Turn to next spread"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#4e0b0c]/20 bg-[#f8f4ec]/90 px-3.5 py-1 font-arch font-bold text-[10px] uppercase tracking-[0.16em] text-[#4e0b0c] hover:bg-[#4e0b0c] hover:text-[#f1ede4] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <span>Next</span>
            <ArrowRight size={12} aria-hidden="true" />
          </button>
        </div>
      </div>
      ) : (
      <div className="w-full px-3 sm:px-6">
        <div className="max-w-[520px] mx-auto">
          <div className="relative rounded-[10px] overflow-hidden shadow-[0_24px_50px_-20px_rgba(42,20,21,0.34)] min-h-[500px] sm:min-h-[560px] flex border border-[#4e0b0c]/14">
            {mobilePages[mobilePageIdx]?.kind === "cover" ? (
              <div
                onClick={() => setMobilePageIdx(1)}
                style={{ backgroundColor: book.coverBg, color: book.coverInk }}
                className="w-full p-7 sm:p-9 flex flex-col justify-between cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-arch font-bold text-[11px] uppercase tracking-[0.22em]"
                    style={{ color: book.coverAccent }}
                  >
                    RNSIT MUNSOC
                  </span>
                  <span className="font-hero text-xs tracking-[0.14em]">{book.volumeLabel}</span>
                </div>

                <div className="my-8 space-y-4">
                  <BookCoverEmblem
                    motif={book.motif}
                    color={book.coverAccent}
                    className="w-24 h-18 opacity-85"
                  />
                  <h2 className="font-hero uppercase text-3xl sm:text-4xl leading-[0.95] tracking-[0.04em]">
                    {book.coverTitle}
                  </h2>
                  <p className="font-display text-base" style={{ color: book.coverAccent }}>
                    {book.coverSubtitle}
                  </p>
                  <p className="font-serif italic text-sm text-[#f1ede4]/82">
                    {book.coverTagline}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#f1ede4]/18 flex items-center justify-between">
                  <span className="font-arch text-[11px] uppercase tracking-[0.16em] text-[#f1ede4]/78">
                    {book.pageRangeLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-arch font-bold text-xs uppercase tracking-[0.16em]">
                    <span>Tap to open</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </span>
                </div>
              </div>
            ) : (
              mobilePages[mobilePageIdx]?.kind === "page" && (
                <div className="w-full bg-[#f5f0e4] text-[#2a1415] p-5 sm:p-7 flex flex-col justify-between">
                  <div className="flex items-center justify-between pb-3 border-b border-[#2a1415]/14 mb-4">
                    <span className="font-hero uppercase text-xs tracking-[0.14em] text-[#4e0b0c]">
                      {book.volumeLabel}
                    </span>
                    <a
                      href={book.pdfUrl}
                      download={book.pdfFileName}
                      className="book-recessed-pill inline-flex items-center gap-1.5 rounded-full bg-[#ebe4d6] text-[#4e0b0c] px-3 py-1 font-arch font-bold text-[10px] uppercase tracking-[0.14em]"
                    >
                      <Download size={10} aria-hidden="true" />
                      <span>download pdf</span>
                    </a>
                  </div>

                  <div className="flex-1">
                    <PrintedEditorialContent
                      block={mobilePages[mobilePageIdx].page.block}
                      onJumpSpread={(sIdx) => setMobilePageIdx(1 + sIdx * 2)}
                      onSelectBook={onSelectBook}
                    />
                  </div>

                  <div className="pt-3 mt-4 border-t border-[#2a1415]/12 flex items-center justify-between text-[11px] font-arch font-semibold text-[#5d4546]">
                    <span>{mobilePages[mobilePageIdx].page.pageNumber}</span>
                    <span className="uppercase tracking-[0.14em]">{book.shortTitle}</span>
                  </div>
                </div>
              )
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={mobilePageIdx === 0}
              onClick={() => setMobilePageIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-full border border-[#4e0b0c]/22 bg-[#faf7f1] px-4 py-2 font-arch font-bold text-xs uppercase tracking-[0.14em] text-[#4e0b0c] disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft size={14} aria-hidden="true" />
              <span>Prev</span>
            </button>

            <span className="font-arch font-bold text-[11px] uppercase tracking-[0.16em] text-[#5d4546]">
              {mobilePageIdx === 0
                ? "Cover"
                : `Page ${mobilePageIdx} of ${mobilePages.length - 1}`}
            </span>

            <button
              type="button"
              disabled={mobilePageIdx === mobilePages.length - 1}
              onClick={() =>
                setMobilePageIdx((i) => Math.min(mobilePages.length - 1, i + 1))
              }
              className="inline-flex items-center gap-1 rounded-full border border-[#4e0b0c]/22 bg-[#faf7f1] px-4 py-2 font-arch font-bold text-xs uppercase tracking-[0.14em] text-[#4e0b0c] disabled:opacity-35 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
