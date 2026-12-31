import { ArrowUpRight, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  COMMITTEES_ROSTER,
  type CommitteeTeamGroup,
  type TeamMember,
} from "../data/teamData";
import {
  computeStickyPillStretch,
  getCommitteeSwitchDirection,
  type PillRect,
} from "../utils/committeeTransition";
import {
  prewarmImagesImmediate,
  prewarmImagesInIdleBatches,
} from "../utils/imagePreloader";

/* ============================================================================
 * 1. CRISP PORTRAIT RENDERER (Native HTML <img> for real cutouts; sculpted bust placeholder)
 * ============================================================================ */
function CommitteeMemberVisual({
  member,
  tone,
  className = "w-full h-full",
}: {
  member: TeamMember;
  tone: "maroon" | "blue";
  className?: string;
}) {
  if (member.photo) {
    return (
      <img
        src={member.photo}
        alt={`${member.name}, ${member.role}`}
        loading="eager"
        decoding="async"
        draggable={false}
        className={`${className} object-contain object-bottom`}
      />
    );
  }

  const silhouetteFill = tone === "maroon" ? "#260506" : "#1F3445";
  const rimStroke =
    tone === "maroon" ? "rgba(241, 237, 228, 0.30)" : "rgba(241, 237, 228, 0.34)";
  const initialFill =
    tone === "maroon" ? "rgba(241, 237, 228, 0.16)" : "rgba(241, 237, 228, 0.18)";

  return (
    <svg
      viewBox="0 0 240 268"
      fill="none"
      className={`${className} block`}
      aria-hidden="true"
    >
      <text
        x="120"
        y="96"
        textAnchor="middle"
        fill={initialFill}
        fontSize="48"
        style={{ fontFamily: '"Forum", Georgia, serif', letterSpacing: "0.08em" }}
      >
        {member.initials}
      </text>
      <path
        d="M 38 268 C 42 206, 72 178, 102 172 L 107 154 C 95 143, 89 125, 89 104 C 89 76, 102 56, 120 56 C 138 56, 151 76, 151 104 C 151 125, 145 143, 133 154 L 138 172 C 168 178, 198 206, 202 268 Z"
        fill={silhouetteFill}
        stroke={rimStroke}
        strokeWidth="1.25"
      />
      <path
        d="M 103 174 L 120 214 L 137 174"
        stroke={rimStroke}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <line
        x1="120"
        y1="214"
        x2="120"
        y2="266"
        stroke={rimStroke}
        strokeWidth="1"
        opacity="0.45"
      />
    </svg>
  );
}

const PORTRAIT_SOFT_BOTTOM_MASK = {
  WebkitMaskImage:
    "linear-gradient(to bottom, #000 0%, #000 76%, rgba(0,0,0,0.62) 89%, transparent 99%)",
  maskImage:
    "linear-gradient(to bottom, #000 0%, #000 76%, rgba(0,0,0,0.62) 89%, transparent 99%)",
} as const;

/* ============================================================================
 * 2. FULL-SCREEN LAYOUT A: "DELEGATES." EDITORIAL WALL (Delegation & Debate, 30+ Members)
 *    - Exact Reference Image 3 ("HUMANS.") architecture:
 *      - Light Maroon / Velvet Mauve (`#6A494A`) cinematic page background from our palette.
 *      - ZERO unnecessary top text or paragraph — strictly monumental edge-to-edge "DELEGATES."
 *      - Opposite Sky-Slate Blue cinematic photo tiles (`grid-cols-2..6`) with smooth, subtle
 *        hover lift & lighting ONLY (no popup/slide-up info window; name stays clean on the card).
 * ============================================================================ */
function DelegationWallOverlay({
  committee,
  direction = 1,
  isOutgoing = false,
}: {
  committee: CommitteeTeamGroup;
  direction?: 1 | -1;
  isOutgoing?: boolean;
}) {
  const cardAnimClass = isOutgoing
    ? ""
    : direction === 1
      ? "animate-committee-card-glide-right"
      : "animate-committee-card-glide-left";

  return (
    <div
      className="min-h-full text-[#f1ede4] px-2.5 sm:px-4 lg:px-5 pt-14 sm:pt-16 pb-14"
      style={{
        background:
          "radial-gradient(ellipse 88% 54% at 50% 6%, #5B1216 0%, #3E090C 48%, #220405 100%)",
      }}
    >
      {/* True Edge-to-Edge Full-Width "DELEGATES." Masthead */}
      <div className="w-full max-w-[1640px] mx-auto pb-2.5 sm:pb-3.5 select-none overflow-hidden">
        <div
          className={isOutgoing ? "" : "animate-committee-headline-rise"}
          style={isOutgoing ? undefined : { animationDelay: "90ms" }}
        >
          <svg
            viewBox="0 0 1560 220"
            className="w-full h-auto block overflow-visible"
            role="heading"
            aria-level={2}
            aria-label="Delegates"
          >
            <text
              x="0"
              y="196"
              textLength="1492"
              lengthAdjust="spacingAndGlyphs"
              fill="#F1EDE4"
              fillOpacity="0.16"
              style={{
                fontFamily: '"Fraunces", Georgia, serif',
                fontWeight: 700,
                fontSize: "238px",
                letterSpacing: "-0.02em",
              }}
            >
              DELEGATES
            </text>
            {/* Crisp Sky-Slate Accent Period Right Beside 'S' */}
            <circle cx="1526" cy="176" r="16" fill="#C8D5DE" fillOpacity="0.92" />
          </svg>
        </div>
      </div>

      {/* Edge-to-Edge 6-Column Sky-Slate Cinematic Portrait Wall */}
      <div className="w-full max-w-[1640px] mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-2.5">
        {committee.members.map((member, idx) => {
          const animateTile = !isOutgoing && idx < 12;
          return (
            <article
              key={member.id}
              style={
                animateTile
                  ? { animationDelay: `${110 + idx * 24}ms` }
                  : undefined
              }
              className={`group relative aspect-[3/3.9] select-none ${
                animateTile ? cardAnimClass : ""
              }`}
            >
            {/* Stationary hitbox outer article; smooth inner visual card lifts cleanly with zero jitter */}
            <div
              style={{
                background:
                  "radial-gradient(ellipse 85% 60% at 50% 26%, #7BA0BC 0%, #4E728E 56%, #233B4E 100%)",
              }}
              className="relative w-full h-full overflow-hidden rounded-[4px] shadow-[0_16px_34px_-18px_rgba(24,6,8,0.62),inset_0_1px_0_rgba(241,237,228,0.24)] transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5"
            >
              {/* Soft theatrical key-light & rim backlight blooming gently on hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 opacity-80 transition-opacity duration-350 group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(circle 48% at 50% 34%, rgba(244,248,252,0.32) 0%, transparent 72%)",
                }}
              />

              {/* Subtle recessed hairline frame behind portrait */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-[2px] border border-[#f1ede4]/12 group-hover:border-[#f1ede4]/26 transition-colors duration-350 z-[5]"
              />

              {/* Crisp Full-Sized Portrait Cutout (Centered bust with full shoulders preserved above name!) */}
              <div
                style={PORTRAIT_SOFT_BOTTOM_MASK}
                className="pointer-events-none absolute inset-x-[3%] top-[5%] bottom-[3%] z-10 transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1"
              >
                <CommitteeMemberVisual member={member} tone="blue" />
              </div>

              {/* Clean Lower Slate Vignette — Keeps Full Shoulders Crisp Above Name */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] z-20"
                style={{
                  background:
                    "linear-gradient(to top, #152634 0%, rgba(21,38,52,0.84) 44%, transparent 100%)",
                }}
              />

              {/* Quiet Lead Marker on First Card */}
              {member.isLead && (
                <span className="pointer-events-none absolute top-2.5 left-2.5 z-30 rounded-[2px] bg-[#f1ede4]/92 px-2 py-0.5 font-arch font-bold text-[8.5px] uppercase tracking-[0.16em] text-[#4e0b0c]">
                  Head
                </span>
              )}

              {/* Clean Name Anchored Bottom-Left + Subtle Corner Accent Dot (Exact Image 4!) */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-2.5 sm:px-3 pb-2.5 sm:pb-3 flex items-end justify-between gap-2">
                <h3 className="font-hero uppercase tracking-[0.04em] text-[0.86rem] sm:text-[0.94rem] leading-[1.08] text-[#f1ede4]">
                  {member.name}
                </h3>
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 shrink-0 mb-1 bg-[#f1ede4]/55 group-hover:bg-[#f1ede4] transition-colors duration-300"
                />
              </div>
            </div>
          </article>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. FULL-SCREEN LAYOUT B: SINGLE-SCREEN ASYMMETRIC CINEMATIC STAGE
 *    For Technical (Alpine Sky bg + Old Bordeaux photos), Content (Deep Old Bordeaux bg + Sky photos),
 *    and E&D & Photography (Alpine Sky bg + Old Bordeaux photos):
 *    - Fits 100% in ONE SINGLE VIEWPORT on desktop/laptop (ZERO scrolling, ZERO title overlap!).
 *    - ZERO filler copy in between — ONLY the monumental committee title centered cleanly.
 *    - Asymmetric rectangular editorial portrait cards framing the title with opposite-color
 *      cinematic studio lighting & smooth hover lift.
 * ============================================================================ */
const ASYMMETRIC_SLOTS_3 = [
  // Slot 0: Head — commanding left editorial anchor (zero overlap with DOCUMENTATION COMMITTEE across 1024px–1920px)
  "lg:top-[12%] lg:left-[3.5%] lg:w-[min(20.5%,calc(47vh*0.822))] lg:aspect-[3/3.65]",
  // Slot 1: Member 1 — high asymmetric right anchor
  "lg:top-[5%] lg:right-[3.5%] lg:w-[min(19.5%,calc(44vh*0.822))] lg:aspect-[3/3.65]",
  // Slot 2: Member 2 — lower center-right asymmetric counterbalance cleanly below the title
  "lg:bottom-[3%] lg:left-[44%] lg:w-[min(19%,calc(39vh*0.822))] lg:aspect-[3/3.65]",
] as const;

const ASYMMETRIC_SLOTS_4 = [
  // Slot 0: Head — upper-left editorial anchor
  "lg:top-[4%] lg:left-[4.5%] lg:w-[min(20%,calc(40vh*0.822))] lg:aspect-[3/3.65]",
  // Slot 1: Member 1 — upper-right staggered lower for organic asymmetry
  "lg:top-[9%] lg:right-[4.5%] lg:w-[min(19.5%,calc(39vh*0.822))] lg:aspect-[3/3.65]",
  // Slot 2: Member 2 — lower-left inset counterbalance
  "lg:bottom-[3%] lg:left-[14%] lg:w-[min(19%,calc(36vh*0.822))] lg:aspect-[3/3.65]",
  // Slot 3: Member 3 — lower-right inset counterbalance
  "lg:bottom-[4%] lg:right-[14%] lg:w-[min(19%,calc(36vh*0.822))] lg:aspect-[3/3.65]",
] as const;

const ASYMMETRIC_SLOTS_5 = [
  // Slot 0: Head — upper center-left anchor cleanly above title
  "lg:top-[2%] lg:left-[24%] lg:w-[min(17.5%,calc(34vh*0.822))] lg:aspect-[3/3.65]",
  // Slot 1: Member 1 — far-left mid asymmetric anchor
  "lg:top-[29%] lg:left-[2.5%] lg:w-[min(18.5%,calc(39vh*0.822))] lg:aspect-[3/3.65]",
  // Slot 2: Member 2 — upper-right asymmetric anchor
  "lg:top-[5%] lg:right-[3.5%] lg:w-[min(18.5%,calc(38vh*0.822))] lg:aspect-[3/3.65]",
  // Slot 3: Member 3 — lower-right counterbalance cleanly below title
  "lg:bottom-[2.5%] lg:right-[15%] lg:w-[min(17.5%,calc(34vh*0.822))] lg:aspect-[3/3.65]",
  // Slot 4: Member 4 — lower center-left counterbalance cleanly below title
  "lg:bottom-[2.5%] lg:left-[27%] lg:w-[min(17.5%,calc(34vh*0.822))] lg:aspect-[3/3.65]",
] as const;

const ASYMMETRIC_SLOTS_6 = [
  // Slot 0: Head — top center-left
  "lg:top-[2%] lg:left-[25%] lg:w-[min(17%,calc(33vh*0.822))] lg:aspect-[3/3.55]",
  // Slot 1: Top right-center
  "lg:top-[3%] lg:right-[22%] lg:w-[min(16.5%,calc(32vh*0.822))] lg:aspect-[3/3.55]",
  // Slot 2: Far left mid
  "lg:top-[27%] lg:left-[3%] lg:w-[min(17.5%,calc(37vh*0.822))] lg:aspect-[3/3.55]",
  // Slot 3: Far right mid-lower
  "lg:top-[30%] lg:right-[3%] lg:w-[min(17.5%,calc(37vh*0.822))] lg:aspect-[3/3.55]",
  // Slot 4: Bottom left-center
  "lg:bottom-[2.5%] lg:left-[23%] lg:w-[min(17%,calc(33vh*0.822))] lg:aspect-[3/3.55]",
  // Slot 5: Bottom right-center
  "lg:bottom-[3%] lg:right-[23%] lg:w-[min(16.5%,calc(32vh*0.822))] lg:aspect-[3/3.55]",
] as const;

function EditorialMemberCard({
  member,
  photoTone,
  topOffsetClass = "top-[8%]",
}: {
  member: TeamMember;
  photoTone: "maroon" | "blue";
  topOffsetClass?: string;
}) {
  const isMaroonPhoto = photoTone === "maroon";

  const cardBg = isMaroonPhoto
    ? "radial-gradient(ellipse 84% 60% at 50% 28%, #821A1F 0%, #4E0B0C 56%, #220304 100%)"
    : "radial-gradient(ellipse 84% 60% at 50% 28%, #769BB7 0%, #4B6F8B 56%, #203647 100%)";

  const rimGlow = isMaroonPhoto
    ? "radial-gradient(circle 46% at 50% 34%, rgba(255,244,226,0.30) 0%, transparent 72%)"
    : "radial-gradient(circle 46% at 50% 34%, rgba(244,248,252,0.34) 0%, transparent 72%)";

  const scrimBottom = isMaroonPhoto
    ? "linear-gradient(to top, #180203 0%, rgba(24,2,3,0.88) 42%, transparent 100%)"
    : "linear-gradient(to top, #142533 0%, rgba(20,37,51,0.88) 42%, transparent 100%)";

  return (
    <article className="group relative w-full h-full select-none">
      {/* Stationary outer hitbox; smooth inner visual card lifts cleanly with zero jitter */}
      <div
        style={{ background: cardBg }}
        className="relative w-full h-full overflow-hidden rounded-[7px] shadow-[0_24px_48px_-20px_rgba(26,10,12,0.58),inset_0_1px_0_rgba(241,237,228,0.24)] transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2"
      >
        {/* Theatrical key-light & shoulder rim glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 opacity-80 transition-opacity duration-400 group-hover:opacity-100"
          style={{ background: rimGlow }}
        />

        {/* Recessed hairline architectural border BEHIND character */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-[4px] border border-[#f1ede4]/14 group-hover:border-[#f1ede4]/28 transition-colors duration-400 z-[5]"
        />

        {/* Subtle offset cast wall shadow behind real cutouts for 2.5D depth */}
        {member.photo && (
          <div
            aria-hidden="true"
            style={PORTRAIT_SOFT_BOTTOM_MASK}
            className={`pointer-events-none absolute inset-x-[4%] ${topOffsetClass} bottom-[4%] z-[8] translate-x-2 translate-y-1.5 opacity-30 blur-[8px] brightness-0 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3 group-hover:translate-y-2.5`}
          >
            <CommitteeMemberVisual member={member} tone={photoTone} />
          </div>
        )}

        {/* Crisp Foreground Character Cutout */}
        <div
          style={PORTRAIT_SOFT_BOTTOM_MASK}
          className={`pointer-events-none absolute inset-x-[4%] ${topOffsetClass} bottom-[4%] z-10 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5`}
        >
          <CommitteeMemberVisual member={member} tone={photoTone} />
        </div>

        {/* Velvet Bottom Vignette — Refined height so shoulders stay visible above name */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%] z-20"
          style={{ background: scrimBottom }}
        />

        {member.isLead && (
          <span className="pointer-events-none absolute top-2.5 left-2.5 z-30 rounded-[2px] bg-[#f1ede4]/92 px-2 py-0.5 font-arch font-bold text-[8.5px] uppercase tracking-[0.16em] text-[#4e0b0c]">
            Head
          </span>
        )}

        {/* Clean Bottom-Left Name & Designation */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 p-3 sm:p-3.5">
          <h3 className="font-hero uppercase tracking-[0.04em] text-[0.88rem] xl:text-[0.98rem] leading-tight text-[#f1ede4]">
            {member.name}
          </h3>
          <p className="font-serif italic text-[0.76rem] xl:text-[0.84rem] text-[#e6dfd1]/85 leading-snug mt-0.5 truncate">
            {member.role}
          </p>
        </div>
      </div>
    </article>
  );
}

function EditorialShowcaseOverlay({
  committee,
  direction = 1,
  isOutgoing = false,
}: {
  committee: CommitteeTeamGroup;
  direction?: 1 | -1;
  isOutgoing?: boolean;
}) {
  const isMaroonOutside = committee.cardTheme === "maroon";
  // Opposite color rule: Deep Old Bordeaux bg -> Sky photos; Alpine Sky bg -> Old Bordeaux photos!
  const photoTone: "maroon" | "blue" = isMaroonOutside ? "blue" : "maroon";
  const cardAnimClass = isOutgoing
    ? ""
    : direction === 1
      ? "animate-committee-card-glide-right"
      : "animate-committee-card-glide-left";

  // Velvety Old Bordeaux wine (matches website #4E0B0C identity) or luminous Alpine Sky-Slate
  const stageBg = isMaroonOutside
    ? "radial-gradient(ellipse 84% 66% at 50% 26%, #5B1216 0%, #3E090C 50%, #220405 100%)"
    : "radial-gradient(ellipse 88% 72% at 50% 34%, #E6EFF5 0%, #CBD9E4 52%, #AFC4D4 100%)";

  const headlineColor = isMaroonOutside ? "text-[#f1ede4]/94" : "text-[#4e0b0c]/92";
  const count = committee.members.length;
  const slots =
    count <= 3
      ? ASYMMETRIC_SLOTS_3
      : count === 4
        ? ASYMMETRIC_SLOTS_4
        : count === 5
          ? ASYMMETRIC_SLOTS_5
          : ASYMMETRIC_SLOTS_6;

  const titlePositionClass =
    count <= 3
      ? "top-[37%] -translate-y-1/2"
      : count === 4
        ? "top-[48%] -translate-y-1/2"
        : "top-[50%] -translate-y-1/2";

  const titleSizeClass =
    count <= 3
      ? "text-[clamp(2.35rem,4.4vw,4.75rem)] leading-[0.95]"
      : count === 4
        ? "text-[clamp(2.6rem,4.8vw,5.1rem)] leading-[0.94]"
        : "text-[clamp(2.25rem,4.2vw,4.35rem)] leading-[0.94]";

  return (
    <div
      style={{ background: stageBg }}
      className="relative w-full min-h-full lg:h-full lg:overflow-hidden px-4 sm:px-8 lg:px-10 pt-16 sm:pt-18 lg:pt-14 pb-6 lg:pb-4"
    >
      {/* Subtle overhead atmospheric studio glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isMaroonOutside
            ? "radial-gradient(circle 48% at 50% 42%, rgba(241,237,228,0.08) 0%, transparent 72%)"
            : "radial-gradient(circle 48% at 50% 46%, rgba(255,253,249,0.34) 0%, transparent 72%)",
        }}
      />

      {/* ================================================================= */}
      {/* DESKTOP (>= 1024px): STRICT SINGLE-SCREEN ASYMMETRIC STAGE        */}
      {/* ================================================================= */}
      <div className="hidden lg:block relative max-w-[1440px] mx-auto w-full h-full">
        {/* Centered Simple Committee Name — Masked Editorial Rise, Zero Card Collision! */}
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-x-0 flex flex-col items-center justify-center text-center z-10 px-6 ${titlePositionClass}`}
        >
          {committee.mastheadLines.map((line, lineIdx) => (
            <span key={line} className="block overflow-hidden py-1 -my-1">
              <span
                style={
                  isOutgoing
                    ? undefined
                    : { animationDelay: `${105 + lineIdx * 75}ms` }
                }
                className={`block font-hero uppercase ${titleSizeClass} tracking-[0.03em] ${headlineColor} ${
                  isOutgoing ? "" : "animate-committee-headline-rise"
                }`}
              >
                {line}
              </span>
            </span>
          ))}
        </div>

        {/* Asymmetric Rectangular Portraits Arranged Cleanly Around the Title */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          {committee.members.slice(0, slots.length).map((member, idx) => (
            <div
              key={member.id}
              style={
                isOutgoing
                  ? undefined
                  : { animationDelay: `${135 + idx * 65}ms` }
              }
              className={`absolute pointer-events-auto ${slots[idx]} hover:z-30 ${cardAnimClass}`}
            >
              <EditorialMemberCard
                member={member}
                photoTone={photoTone}
                topOffsetClass={committee.id === "documentation" && idx === 0 ? "top-[9%]" : "top-[6%]"}
              />
            </div>
          ))}
        </div>
      </div>

      {/* ================================================================= */}
      {/* MOBILE & TABLET (< 1024px): CLEAN ASYMMETRIC MAGAZINE GRID        */}
      {/* ================================================================= */}
      <div className="lg:hidden relative z-10 max-w-[660px] mx-auto pt-3 pb-10">
        <h2
          className={`text-center font-hero uppercase text-[clamp(2.4rem,10.5vw,4.2rem)] leading-[0.9] tracking-[0.03em] mb-6 ${headlineColor}`}
        >
          {committee.mastheadLines.map((line, lineIdx) => (
            <span key={line} className="block overflow-hidden">
              <span
                style={
                  isOutgoing
                    ? undefined
                    : { animationDelay: `${95 + lineIdx * 70}ms` }
                }
                className={`block ${isOutgoing ? "" : "animate-committee-headline-rise"}`}
              >
                {line}
              </span>
            </span>
          ))}
        </h2>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
          {committee.members.map((member, idx) => (
            <div
              key={member.id}
              style={
                isOutgoing
                  ? undefined
                  : { animationDelay: `${125 + idx * 55}ms` }
              }
              className={`aspect-[3/3.7] ${cardAnimClass} ${
                idx === 0
                  ? "col-span-2 max-w-[260px] mx-auto w-full"
                  : idx % 2 === 0
                    ? "mt-3"
                    : ""
              }`}
            >
              <EditorialMemberCard member={member} photoTone={photoTone} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. MAIN SECTION: 4 CINEMATIC COMMITTEE CARDS (Maroon -> Blue -> Maroon -> Blue)
 * ============================================================================ */
export function CommitteesShowcaseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const desktopNavRef = useRef<HTMLElement>(null);
  const desktopTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const mobileTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const stageScrollRef = useRef<HTMLDivElement>(null);
  const prevPillRectRef = useRef<PillRect | null>(null);
  const pillSettleTimerRef = useRef<number | null>(null);
  const outgoingTimerRef = useRef<number | null>(null);
  const switchSeqRef = useRef(0);

  const [activeCommitteeId, setActiveCommitteeId] = useState<string | null>(null);
  const [cardsVisible, setCardsVisible] = useState(false);
  const [hoveredTabId, setHoveredTabId] = useState<string | null>(null);
  const [switchMeta, setSwitchMeta] = useState<{
    dir: 1 | -1;
    isSwitch: boolean;
    seq: number;
  }>({ dir: 1, isSwitch: false, seq: 0 });
  const [outgoingStage, setOutgoingStage] = useState<{
    committee: CommitteeTeamGroup;
    scrollTop: number;
    dir: 1 | -1;
    key: number;
  } | null>(null);
  const [pillState, setPillState] = useState<{
    left: number;
    width: number;
    phase: "idle" | "stretch" | "settle";
  }>({ left: 0, width: 0, phase: "idle" });

  const activeCommittee =
    COMMITTEES_ROSTER.find((c) => c.id === activeCommitteeId) ?? null;

  // Gently pre-warm ALL committee leads + teammates in throttled idle batches of 4 once Teams mounts
  // so opening any committee card shows every teammate instantly alongside the head (zero lag, zero main-thread jank!)
  useEffect(() => {
    const leadUrls: string[] = [];
    const memberUrls: string[] = [];
    for (const c of COMMITTEES_ROSTER) {
      for (const m of c.members) {
        if (!m.photo) continue;
        if (m.isLead) leadUrls.push(m.photo);
        else memberUrls.push(m.photo);
      }
    }
    return prewarmImagesInIdleBatches([...leadUrls, ...memberUrls], {
      concurrency: 4,
      initialDelayMs: 420,
    });
  }, []);

  // Immediately priority-prewarm a specific committee's teammates the moment user hovers or focuses its card
  const prewarmCommittee = useCallback((committee: CommitteeTeamGroup) => {
    const urls = committee.members.map((m) => m.photo).filter((p): p is string => Boolean(p));
    prewarmImagesImmediate(urls);
  }, []);

  const hoverRect: PillRect | null =
    hoveredTabId && hoveredTabId !== activeCommitteeId && desktopTabRefs.current[hoveredTabId]
      ? {
          left: desktopTabRefs.current[hoveredTabId]!.offsetLeft,
          width: desktopTabRefs.current[hoveredTabId]!.offsetWidth,
        }
      : null;

  const openCommittee = useCallback((id: string) => {
    if (outgoingTimerRef.current) {
      window.clearTimeout(outgoingTimerRef.current);
      outgoingTimerRef.current = null;
    }
    setOutgoingStage(null);
    setHoveredTabId(null);
    prevPillRectRef.current = null;
    const nextSeq = ++switchSeqRef.current;
    setSwitchMeta({ dir: 1, isSwitch: false, seq: nextSeq });
    setActiveCommitteeId(id);
  }, []);

  const switchCommittee = useCallback(
    (nextId: string) => {
      if (!activeCommitteeId || nextId === activeCommitteeId) return;
      const fromIdx = COMMITTEES_ROSTER.findIndex((c) => c.id === activeCommitteeId);
      const toIdx = COMMITTEES_ROSTER.findIndex((c) => c.id === nextId);
      if (fromIdx === -1 || toIdx === -1) return;

      const dir = getCommitteeSwitchDirection(fromIdx, toIdx);
      const departing = COMMITTEES_ROSTER[fromIdx];
      const currentScroll = stageScrollRef.current?.scrollTop ?? 0;

      if (outgoingTimerRef.current) {
        window.clearTimeout(outgoingTimerRef.current);
      }

      const nextSeq = ++switchSeqRef.current;
      setOutgoingStage({
        committee: departing,
        scrollTop: currentScroll,
        dir,
        key: nextSeq,
      });
      setSwitchMeta({ dir, isSwitch: true, seq: nextSeq });
      setActiveCommitteeId(nextId);

      outgoingTimerRef.current = window.setTimeout(() => {
        setOutgoingStage(null);
        outgoingTimerRef.current = null;
      }, 610);
    },
    [activeCommitteeId]
  );

  const closeOverlay = useCallback(() => {
    if (outgoingTimerRef.current) {
      window.clearTimeout(outgoingTimerRef.current);
      outgoingTimerRef.current = null;
    }
    if (pillSettleTimerRef.current) {
      window.clearTimeout(pillSettleTimerRef.current);
      pillSettleTimerRef.current = null;
    }
    setOutgoingStage(null);
    setHoveredTabId(null);
    prevPillRectRef.current = null;
    setActiveCommitteeId(null);
  }, []);

  // Elastic 2-phase "sticky-stretch" nav fill capsule (Phase 1: stretch across gap -> Phase 2: spring settle)
  useLayoutEffect(() => {
    if (!activeCommitteeId) {
      setPillState({ left: 0, width: 0, phase: "idle" });
      prevPillRectRef.current = null;
      return;
    }

    const measureTarget = (): PillRect | null => {
      const btn = desktopTabRefs.current[activeCommitteeId];
      if (!btn) return null;
      return { left: btn.offsetLeft, width: btn.offsetWidth };
    };

    const target = measureTarget();
    if (target) {
      if (pillSettleTimerRef.current) {
        window.clearTimeout(pillSettleTimerRef.current);
        pillSettleTimerRef.current = null;
      }

      const prevRect = prevPillRectRef.current;
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      if (prevRect && !reducedMotion) {
        const stretched = computeStickyPillStretch(prevRect, target);
        setPillState({ left: stretched.left, width: stretched.width, phase: "stretch" });
        pillSettleTimerRef.current = window.setTimeout(() => {
          const latest = measureTarget() ?? target;
          setPillState({ left: latest.left, width: latest.width, phase: "settle" });
          prevPillRectRef.current = latest;
          pillSettleTimerRef.current = null;
        }, 155);
      } else {
        setPillState({ left: target.left, width: target.width, phase: "idle" });
        prevPillRectRef.current = target;
      }
    }

    // Center active pill cleanly on mobile scrollable bar
    mobileTabRefs.current[activeCommitteeId]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });

    const syncStatic = () => {
      const latest = measureTarget();
      if (!latest) return;
      prevPillRectRef.current = latest;
      setPillState({ left: latest.left, width: latest.width, phase: "idle" });
    };

    window.addEventListener("resize", syncStatic);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && desktopNavRef.current) {
      ro = new ResizeObserver(syncStatic);
      ro.observe(desktopNavRef.current);
    }

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) syncStatic();
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("resize", syncStatic);
      ro?.disconnect();
    };
  }, [activeCommitteeId]);

  useEffect(() => {
    return () => {
      if (pillSettleTimerRef.current) window.clearTimeout(pillSettleTimerRef.current);
      if (outgoingTimerRef.current) window.clearTimeout(outgoingTimerRef.current);
    };
  }, []);

  // Reset scroll cleanly to top on committee switch
  useEffect(() => {
    if (stageScrollRef.current) {
      stageScrollRef.current.scrollTop = 0;
    }
  }, [activeCommitteeId]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setCardsVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setCardsVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!activeCommitteeId) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeOverlay();
      } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const idx = COMMITTEES_ROSTER.findIndex((c) => c.id === activeCommitteeId);
        if (idx === -1) return;
        const delta = e.key === "ArrowRight" ? 1 : -1;
        const nextIdx = (idx + delta + COMMITTEES_ROSTER.length) % COMMITTEES_ROSTER.length;
        switchCommittee(COMMITTEES_ROSTER[nextIdx].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeCommitteeId, closeOverlay, switchCommittee]);

  const activeIsLightMaroon = activeCommittee?.cardTheme === "maroon";

  return (
    <>
      <section
        id="committees"
        ref={sectionRef}
        data-nav-theme="alabaster"
        className="relative bg-[#f1ede4] text-[#2a1415] py-16 sm:py-22 lg:py-26 px-4 sm:px-8 lg:px-10 overflow-x-clip"
      >
        <div className="max-w-[1340px] 2xl:max-w-[1460px] mx-auto">
          {/* Warm Welcoming Editorial Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-14">
            <div>
              <div className="flex items-center gap-3 mb-2.5">
                <span className="h-px w-8 bg-[#4e0b0c]/35" />
                <span className="font-arch font-bold text-[10.5px] sm:text-xs uppercase tracking-[0.22em] text-[#6a494a]">
                  Four Specialized Wings
                </span>
              </div>
              <h2 className="font-display font-semibold text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.06] tracking-[-0.015em] text-[#2a1415]">
                Behind every summit are our{" "}
                <span className="font-serif italic font-semibold text-[#4e0b0c]">
                  four committees
                </span>
              </h2>
            </div>

            <p className="font-body text-sm sm:text-[0.96rem] text-[#5d4546] max-w-md leading-relaxed">
              Select any wing below to step inside its full-screen roster and meet every member
              powering RNSIT MUNSOC.
            </p>
          </div>

          {/* 4 Decluttered 2.5D Cinematic Poster Cards (Maroon -> Blue -> Maroon -> Blue) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 xl:gap-7">
            {COMMITTEES_ROSTER.map((committee, idx) => {
              const isMaroon = committee.cardTheme === "maroon";
              const lead = committee.members[0];
              const leadTopClass = "top-[12%]";

              const cardGradient = isMaroon
                ? "radial-gradient(ellipse 82% 58% at 50% 28%, #821A1F 0%, #4E0B0C 54%, #210304 100%)"
                : "radial-gradient(ellipse 82% 58% at 50% 28%, #7398B5 0%, #44657F 54%, #1B2E3E 100%)";

              const rimHalo = isMaroon
                ? "radial-gradient(circle 42% at 50% 39%, rgba(255,244,226,0.34) 0%, rgba(230,210,185,0.12) 48%, transparent 76%)"
                : "radial-gradient(circle 42% at 50% 39%, rgba(244,248,252,0.38) 0%, rgba(204,220,234,0.14) 48%, transparent 76%)";

              const keyBeam =
                "linear-gradient(132deg, rgba(255,246,232,0.16) 0%, rgba(255,246,232,0.04) 36%, transparent 62%)";

              const scrimBottom = isMaroon
                ? "linear-gradient(to top, #180203 0%, #1E0304 25%, rgba(30,3,4,0.88) 47%, rgba(30,3,4,0.32) 72%, transparent 100%)"
                : "linear-gradient(to top, #12212D 0%, #162736 25%, rgba(22,39,54,0.88) 47%, rgba(22,39,54,0.32) 72%, transparent 100%)";

              return (
                <button
                  key={committee.id}
                  type="button"
                  onClick={() => openCommittee(committee.id)}
                  onMouseEnter={() => prewarmCommittee(committee)}
                  onFocus={() => prewarmCommittee(committee)}
                  style={{
                    transitionDelay: cardsVisible ? `${idx * 80}ms` : "0ms",
                  }}
                  className={`group relative block text-left aspect-[3/4.2] w-full rounded-[12px] transition-[opacity,transform] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4e0b0c] focus-visible:ring-offset-4 focus-visible:ring-offset-[#f1ede4] ${
                    cardsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                  }`}
                >
                  {/* GPU-Composited Elevated Shadow Layer (Moves with card -> zero white underlay lip!) */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-2 top-4 bottom-2 rounded-[12px] shadow-[0_36px_68px_-12px_rgba(24,10,11,0.72)] opacity-0 transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-hover:-translate-y-2.5"
                  />

                  {/* Inner Visual Card: Zero transition-delay -> instant silky 60fps 2.5D lift */}
                  <div
                    style={{ background: cardGradient }}
                    className="relative w-full h-full overflow-hidden rounded-[12px] shadow-[0_24px_48px_-22px_rgba(32,12,13,0.55),inset_0_1px_0_rgba(241,237,228,0.24)] transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2.5"
                  >
                    {/* PLANE 0: Diagonal Volumetric Key-Light Shaft + Rim Backlight Halo */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-0"
                      style={{ background: keyBeam }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-0 opacity-75 transition-opacity duration-400 ease-out group-hover:opacity-100"
                      style={{ background: rimHalo }}
                    />

                    {/* PLANE 1 (RECESSED BEHIND CHARACTER — z-10): Hairline Frame + Single Engraved Roman Numeral (No Circle, No Duplicate 01!) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-10 transition-transform duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-1.5"
                    >
                      <span className="absolute inset-3 rounded-[7px] border border-[#f1ede4]/16 group-hover:border-[#f1ede4]/30 transition-colors duration-400" />
                      <span className="select-none absolute top-4 left-6 font-hero text-[5.4rem] leading-none text-[#f1ede4]/[0.11]">
                        {committee.shortNum}
                      </span>
                    </div>

                    {/* PLANE 2 (CAST WALL SHADOW — z-15): Offset shadow behind lead for 2.5D separation */}
                    {lead?.photo && (
                      <div
                        aria-hidden="true"
                        style={PORTRAIT_SOFT_BOTTOM_MASK}
                        className={`pointer-events-none absolute inset-x-[3%] ${leadTopClass} bottom-[5%] z-[15] translate-x-2.5 translate-y-2 opacity-[0.34] blur-[9px] brightness-0 transition-transform duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-4 group-hover:translate-y-3`}
                      >
                        <CommitteeMemberVisual member={lead} tone={committee.cardTheme} />
                      </div>
                    )}

                    {/* PLANE 3 (FOREGROUND HERO CHARACTER — z-20): Crisp Real Cutout Standing IN FRONT of Frame & Shadow */}
                    {lead && (
                      <div
                        style={PORTRAIT_SOFT_BOTTOM_MASK}
                        className={`pointer-events-none absolute inset-x-[3%] ${leadTopClass} bottom-[5%] z-20 transition-transform duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2.5`}
                      >
                        <CommitteeMemberVisual member={lead} tone={committee.cardTheme} />
                      </div>
                    )}

                    {/* Top-Right Interactive Enter Arrow (No duplicate 01–04 on left!) */}
                    <div className="pointer-events-none absolute top-5 right-5 z-30">
                      <span className="w-7 h-7 rounded-full border border-[#f1ede4]/26 bg-[#f1ede4]/[0.08] inline-flex items-center justify-center text-[#f1ede4]/90 transition-colors duration-300 group-hover:bg-[#f1ede4] group-hover:text-[#4e0b0c] group-hover:border-[#f1ede4]">
                        <ArrowUpRight
                          size={14}
                          aria-hidden="true"
                          className="transition-transform duration-300 ease-out group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
                        />
                      </span>
                    </div>

                    {/* Deep Velvet Bottom Vignette */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] z-[25]"
                      style={{ background: scrimBottom }}
                    />

                    {/* Decluttered Editorial Typography — Committee Name + Diamond Ornament Lead Line */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-6 pb-6 pt-4 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5">
                      <h3 className="font-display font-semibold text-[1.48rem] xl:text-[1.64rem] leading-[1.08] tracking-[-0.01em] text-[#f1ede4]">
                        {committee.name}
                      </h3>
                      <div className="mt-2.5 flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rotate-45 shrink-0 bg-[#d4c8b2]/75 transition-transform duration-300 ease-out group-hover:rotate-[135deg] group-hover:bg-[#f1ede4]"
                        />
                        <p className="font-serif italic text-[0.9rem] leading-tight text-[#e6dfd1]/92 truncate">
                          {lead?.name}
                        </p>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CINEMATIC FULL-SCREEN COMMITTEE ROSTER OVERLAY                    */}
      {/* Sticky Elastic Pill Nav + Directional Velvet Curtain Wipe         */}
      {/* ================================================================= */}
      {activeCommittee && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeCommittee.name}: Full Committee Roster`}
          data-lenis-prevent
          className={`animate-modal-backdrop fixed inset-0 z-[120] overflow-hidden transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            activeIsLightMaroon ? "bg-[#36070A]" : "bg-[#CBD9E4]"
          }`}
        >
          {/* Sticky Floating Top Overlay Navigation — Elastic Sticky-Stretch Active Pill */}
          <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between md:justify-center gap-3 px-4 sm:px-6 pt-3 sm:pt-3.5">
            {/* Desktop Centered 4-Wing Switcher Rail with Elastic Sticky-Stretch Capsule */}
            <nav
              ref={desktopNavRef}
              aria-label="Switch committee"
              onMouseLeave={() => setHoveredTabId(null)}
              className={`pointer-events-auto relative hidden md:flex items-center gap-0.5 rounded-full border p-1 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                activeIsLightMaroon
                  ? "border-[#f1ede4]/20 bg-[#1c0204]/78 shadow-[0_14px_34px_-10px_rgba(10,1,2,0.78)]"
                  : "border-[#24394a]/18 bg-[#f1ede4]/84 shadow-[0_14px_32px_-12px_rgba(24,42,56,0.32)]"
              }`}
            >
              {/* Soft Hover Ghost Capsule Previewing Target Tab */}
              <span
                aria-hidden="true"
                style={{
                  transform: `translate3d(${hoverRect?.left ?? pillState.left}px, 0, 0)`,
                  width: `${hoverRect?.width ?? pillState.width}px`,
                  opacity: hoverRect ? 1 : 0,
                }}
                className={`pointer-events-none absolute top-1 bottom-1 left-0 z-0 rounded-full transition-[transform,width,opacity] duration-280 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  activeIsLightMaroon ? "bg-[#f1ede4]/[0.11]" : "bg-[#24394a]/[0.09]"
                }`}
              />

              {/* Elastic Sticky-Stretch Active Fill Pill */}
              {pillState.width > 0 && (
                <span
                  aria-hidden="true"
                  style={{
                    transform: `translate3d(${pillState.left}px, 0, 0)`,
                    width: `${pillState.width}px`,
                    transitionTimingFunction:
                      pillState.phase === "stretch"
                        ? "cubic-bezier(0.32, 0.02, 0.16, 1)"
                        : pillState.phase === "settle"
                          ? "cubic-bezier(0.22, 1.16, 0.36, 1)"
                          : "cubic-bezier(0.22, 1, 0.36, 1)",
                    transitionDuration:
                      pillState.phase === "stretch"
                        ? "165ms"
                        : pillState.phase === "settle"
                          ? "380ms"
                          : "0ms",
                  }}
                  className={`pointer-events-none absolute top-1 bottom-1 left-0 z-[1] rounded-full transition-[transform,width,background-color,box-shadow] ${
                    activeIsLightMaroon
                      ? "bg-[#f1ede4] shadow-[0_6px_18px_-4px_rgba(0,0,0,0.52)]"
                      : "bg-[#4e0b0c] shadow-[0_6px_18px_-4px_rgba(78,11,12,0.58)]"
                  }`}
                />
              )}

              {COMMITTEES_ROSTER.map((wing) => {
                const isCurrent = wing.id === activeCommittee.id;
                const textClass = isCurrent
                  ? activeIsLightMaroon
                    ? "text-[#3b080b]"
                    : "text-[#f1ede4]"
                  : activeIsLightMaroon
                    ? "text-[#f1ede4]/78 hover:text-[#f1ede4]"
                    : "text-[#24394a]/80 hover:text-[#4e0b0c]";

                return (
                  <button
                    key={wing.id}
                    ref={(el) => {
                      desktopTabRefs.current[wing.id] = el;
                    }}
                    type="button"
                    onMouseEnter={() => setHoveredTabId(wing.id)}
                    onClick={() => switchCommittee(wing.id)}
                    className={`relative z-10 rounded-full px-3.5 py-1.5 font-arch font-bold text-[10px] uppercase tracking-[0.16em] transition-colors duration-350 cursor-pointer ${textClass}`}
                  >
                    {wing.shortTabLabel}
                  </button>
                );
              })}
            </nav>

            {/* Mobile Sticky Scrollable Wing Switcher Pills */}
            <div className="pointer-events-auto md:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-[calc(100vw-110px)]">
              {COMMITTEES_ROSTER.map((wing) => {
                const isCurrent = wing.id === activeCommittee.id;
                const pillClasses = isCurrent
                  ? activeIsLightMaroon
                    ? "bg-[#f1ede4] text-[#3b080b] shadow-sm"
                    : "bg-[#4e0b0c] text-[#f1ede4] shadow-sm"
                  : activeIsLightMaroon
                    ? "bg-[#1c0204]/78 text-[#f1ede4]/82 border border-[#f1ede4]/16"
                    : "bg-[#f1ede4]/86 text-[#24394a] border border-[#24394a]/16";
                return (
                  <button
                    key={wing.id}
                    ref={(el) => {
                      mobileTabRefs.current[wing.id] = el;
                    }}
                    type="button"
                    onClick={() => switchCommittee(wing.id)}
                    className={`shrink-0 rounded-full px-3 py-1 font-arch font-bold text-[9.5px] uppercase tracking-[0.14em] transition-[background-color,color,border-color,transform] duration-350 active:scale-95 cursor-pointer ${pillClasses}`}
                  >
                    {wing.shortTabLabel}
                  </button>
                );
              })}
            </div>

            {/* Crisp Top-Right Sticky Close Button — Harmonized to Active Backdrop */}
            <button
              type="button"
              onClick={closeOverlay}
              aria-label="Close committee roster"
              className={`pointer-events-auto md:absolute md:right-6 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-arch font-bold text-[10px] uppercase tracking-[0.18em] backdrop-blur-md transition-[background-color,color,border-color] duration-400 cursor-pointer ${
                activeIsLightMaroon
                  ? "border-[#f1ede4]/24 bg-[#1c0204]/78 text-[#f1ede4] shadow-[0_12px_28px_-12px_rgba(12,1,2,0.68)] hover:bg-[#f1ede4] hover:text-[#3b080b] hover:border-[#f1ede4]"
                  : "border-[#24394a]/20 bg-[#f1ede4]/86 text-[#24394a] shadow-[0_12px_26px_-14px_rgba(24,42,56,0.28)] hover:bg-[#4e0b0c] hover:text-[#f1ede4] hover:border-[#4e0b0c]"
              }`}
            >
              <span>Close</span>
              <X size={13} aria-hidden="true" />
            </button>
          </header>

          {/* OUTGOING COMMITTEE LAYER (z-10): Drifts softly away behind incoming curtain wipe */}
          {outgoingStage && (
            <div
              key={`out-${outgoingStage.key}-${outgoingStage.committee.id}`}
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-10 overflow-hidden ${
                outgoingStage.dir === 1
                  ? "animate-committee-depart-left"
                  : "animate-committee-depart-right"
              }`}
            >
              <div
                style={
                  outgoingStage.scrollTop > 0
                    ? { transform: `translate3d(0, -${outgoingStage.scrollTop}px, 0)` }
                    : undefined
                }
                className="w-full h-full"
              >
                {outgoingStage.committee.overlayLayout === "wall" ? (
                  <DelegationWallOverlay committee={outgoingStage.committee} isOutgoing />
                ) : (
                  <EditorialShowcaseOverlay committee={outgoingStage.committee} isOutgoing />
                )}
              </div>
            </div>
          )}

          {/* INCOMING ACTIVE COMMITTEE STAGE (z-20): Directional Velvet Curtain Wipe + Staggered Reveal */}
          <div
            ref={stageScrollRef}
            key={`in-${switchMeta.seq}-${activeCommittee.id}`}
            data-lenis-prevent
            className={`relative z-20 w-full h-full ${
              switchMeta.isSwitch
                ? switchMeta.dir === 1
                  ? "animate-committee-wipe-right"
                  : "animate-committee-wipe-left"
                : "animate-committee-stage"
            } ${
              activeCommittee.overlayLayout === "wall"
                ? "overflow-y-auto overscroll-contain"
                : "overflow-y-auto lg:overflow-hidden overscroll-contain"
            }`}
          >
            {activeCommittee.overlayLayout === "wall" ? (
              <DelegationWallOverlay
                committee={activeCommittee}
                direction={switchMeta.dir}
              />
            ) : (
              <EditorialShowcaseOverlay
                committee={activeCommittee}
                direction={switchMeta.dir}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}
