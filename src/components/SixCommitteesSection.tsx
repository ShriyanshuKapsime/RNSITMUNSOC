import { ChevronDown, ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SIX_COMMITTEES_ROSTER, type TeamMember } from "../data/teamData";
import {
  STAGE_BATCH_SIZE,
  getCommitteeBatchCount,
  getCommitteeBatchMembers,
  getDesktopStageSlots,
  normalizeBatchIndex,
} from "../utils/committeeStage";

type StagePhase = "initial" | "idle" | "exiting" | "entering";

const EXIT_STAGGER_MS = 40;
const EXIT_DURATION_MS = 270;
const ENTER_STAGGER_MS = 56;
const ENTER_DURATION_MS = 420;
const AUTO_CYCLE_MS = 6500;

/**
 * Pure Graphic Solid Old-Bordeaux Portrait Card — Exact Video Hover Choreography:
 * - At rest: ultra-clean solid Old Bordeaux (`#5B0E11`) square with crisp subject silhouette /
 *   transparent WebP cutout and ZERO visual text clutter (just like frames 00:05.333 of the video!).
 * - On hover (or tap on touch devices):
 *   1. Square lifts smoothly (`scale-[1.055]`, elevated shadow, `z-30`).
 *   2. Subject cutout subtly rises & scales upward so their head pops cleanly ABOVE the top edge
 *      of the maroon square (`overflow: visible` top, clipped along sides & bottom).
 *   3. Sleek dark bottom gradient + Member Name & Designation wipe smoothly left-to-right!
 */
function CommitteeVideoPortraitCard({
  member,
  phase,
  slotIdx,
  compact = false,
  isTouchRevealed = false,
  onTouchToggle,
}: {
  member: TeamMember;
  phase: StagePhase;
  slotIdx: number;
  compact?: boolean;
  isTouchRevealed?: boolean;
  onTouchToggle?: () => void;
}) {
  let motionClass = "";
  let motionDelayMs = 0;

  if (phase === "initial") {
    motionClass = "committee-curtain-in";
    motionDelayMs = slotIdx * 85;
  } else if (phase === "exiting") {
    motionClass = "committee-card-exit";
    motionDelayMs = slotIdx * EXIT_STAGGER_MS;
  } else if (phase === "entering") {
    motionClass = "committee-card-enter";
    motionDelayMs = slotIdx * ENTER_STAGGER_MS;
  }

  return (
    <div
      style={{
        animationDelay: motionDelayMs ? `${motionDelayMs}ms` : undefined,
        transformOrigin: "center center",
      }}
      onClick={onTouchToggle}
      className={`${motionClass} group relative aspect-square w-full select-none cursor-pointer ${
        isTouchRevealed ? "committee-card-revealed" : ""
      }`}
    >
      {/* Solid Old Bordeaux Architectural Square Frame (Pop-out head allowed above top edge!) */}
      <div
        className={`relative w-full h-full bg-[#5b0e11] shadow-[0_18px_38px_-18px_rgba(42,20,21,0.48)] transition-all duration-380 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.055] group-hover:shadow-[0_28px_54px_-16px_rgba(78,11,12,0.58)] ${
          isTouchRevealed ? "scale-[1.04]" : ""
        }`}
        style={{ clipPath: "inset(-22% 0% 0% 0%)" }}
      >
        {/* Subtle inner studio warmth gradient inside the Old Bordeaux square */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 28%, rgba(212,200,178,0.16) 0%, rgba(91,14,17,0) 62%), linear-gradient(160deg, #6e1518 0%, #4e0b0c 100%)",
          }}
        />

        {/* Subject Portrait Layer — Rises slightly above top edge on hover (exact video pop-out!) */}
        {member.photo ? (
          <img
            src={member.photo}
            alt={`${member.name} — ${member.role}`}
            loading="lazy"
            decoding="async"
            className={`absolute inset-x-0 bottom-0 w-full h-[106%] object-contain object-bottom transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[5%] group-hover:scale-[1.05] ${
              isTouchRevealed ? "-translate-y-[4%] scale-[1.04]" : ""
            }`}
          />
        ) : (
          <svg
            viewBox="0 0 240 256"
            fill="none"
            className={`absolute inset-x-0 bottom-0 w-full h-[106%] block overflow-visible transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[5%] group-hover:scale-[1.05] ${
              isTouchRevealed ? "-translate-y-[4%] scale-[1.04]" : ""
            }`}
            aria-hidden="true"
          >
            {/* Quiet engraved initials behind bust */}
            <text
              x="120"
              y="98"
              textAnchor="middle"
              fill="rgba(241, 237, 228, 0.16)"
              fontSize="48"
              style={{ fontFamily: '"Forum", Georgia, serif', letterSpacing: "0.08em" }}
            >
              {member.initials}
            </text>
            {/* Sculpted Diplomatic Bust Silhouette (Head rises near/above top rim on hover!) */}
            <path
              d="M 38 260 C 42 198, 72 170, 102 164 L 107 146 C 95 135, 89 117, 89 96 C 89 68, 102 48, 120 48 C 138 48, 151 68, 151 96 C 151 117, 145 135, 133 146 L 138 164 C 168 170, 198 198, 202 260 Z"
              fill="#260809"
              stroke="rgba(241, 237, 228, 0.30)"
              strokeWidth="1.25"
            />
            <path
              d="M 103 166 L 120 206 L 137 166"
              stroke="rgba(241, 237, 228, 0.32)"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <line
              x1="120"
              y1="206"
              x2="120"
              y2="256"
              stroke="rgba(241, 237, 228, 0.2)"
              strokeWidth="1.1"
            />
          </svg>
        )}

        {/* Whisper-Minimal Team Lead Corner Accent (Clean, never clutters the square) */}
        {member.isLead && (
          <span
            className={`pointer-events-none absolute top-2 left-2 z-20 bg-[#f1ede4]/92 text-[#4e0b0c] font-arch font-bold uppercase tracking-[0.14em] rounded-[2px] shadow-xs transition-opacity duration-300 ${
              compact ? "text-[8px] px-1.5 py-0.5" : "text-[8.5px] px-1.5 py-0.5"
            }`}
          >
            Lead
          </span>
        )}

        {/* Hover-Only Bottom Gradient Scrim (Zero clutter at rest — exact video frames 00:05.333–00:07.667!) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#1a0405]/92 via-[#1a0405]/45 to-transparent transition-opacity duration-300 ${
            isTouchRevealed ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        />

        {/* Hover-Only Left-to-Right Wiping Name & Designation (Exact "Daniel Okafor" / "Kai Tanaka" Wipe!) */}
        <div
          className={`committee-caption-wipe pointer-events-none absolute inset-x-0 bottom-0 z-20 ${
            compact ? "p-2.5" : "p-3 xl:p-3.5"
          }`}
        >
          <p
            className={`font-display font-semibold text-[#f1ede4] leading-tight truncate ${
              compact ? "text-xs min-[400px]:text-sm" : "text-[0.92rem] xl:text-[1rem]"
            }`}
          >
            {member.name}
          </p>
          <p
            className={`font-serif italic text-[#d4c8b2] leading-tight truncate mt-0.5 ${
              compact ? "text-[11px]" : "text-xs xl:text-[0.84rem]"
            }`}
          >
            {member.role}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * SIX COMMITTEES SECTION — 1:1 VIDEO CHOREOGRAPHY IN OLD BORDEAUX THEME + VARIABLE SIZES (3 to 30+):
 * 1. Initial viewport scroll-in curtain wipe on the portrait squares.
 * 2. Staggered scale-to-zero exit -> clean "Our Team" breath -> staggered spring-pop-in entrance
 *    whenever switching committees OR cycling sets in large 30+ committees.
 * 3. Left sidebar active title left-to-right clip wipe + Old Bordeaux dot.
 * 4. Pure solid Old Bordeaux cards at rest -> head pop-out + left-to-right name/role wipe on hover.
 * 5. Cursor-tracking radial Old Bordeaux / Sky-Slate spotlight glow flowing inside the giant
 *    italic serif "Our Team" strokes.
 * 6. Adaptive variable-size choreography: balanced 1..5 constellations (e.g. airy 3-card triangle
 *    for Editing & Design) + calm minimalist set switcher with auto-pause progress hairline &
 *    expandable full-roster drawer for 30+ member committees (e.g. Delegation & Debate).
 */
export function SixCommitteesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const desktopCollageRef = useRef<HTMLDivElement>(null);
  const spotlightWrapRef = useRef<HTMLDivElement>(null);
  const spotlightOurRef = useRef<HTMLSpanElement>(null);
  const spotlightTeamRef = useRef<HTMLSpanElement>(null);
  const cachedRectsRef = useRef<{ our: DOMRect | null; team: DOMRect | null }>({
    our: null,
    team: null,
  });
  const spotRafRef = useRef<number | null>(null);
  const latestPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const transitionTimersRef = useRef<number[]>([]);

  // `selectedIdx` updates immediately (drives snappy left sidebar + title wipe),
  // while `displayedIdx` & `displayedPage` swap mid-animation right after cards shrink to scale(0)!
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [displayedIdx, setDisplayedIdx] = useState(0);
  const [displayedPage, setDisplayedPage] = useState(0);
  const [phase, setPhase] = useState<StagePhase>("initial");
  const [hasEnteredView, setHasEnteredView] = useState(false);

  // Minimalist auto-cycle & full roster drawer controls for large committees (> 5 members)
  const [isStageHovered, setIsStageHovered] = useState(false);
  const [isAutoPaused, setIsAutoPaused] = useState(false);
  const [showFullRoster, setShowFullRoster] = useState(false);
  const [touchRevealedId, setTouchRevealedId] = useState<string | null>(null);
  const [cycleKey, setCycleKey] = useState(0);

  const selectedCommittee = SIX_COMMITTEES_ROSTER[selectedIdx];
  const displayedCommittee = SIX_COMMITTEES_ROSTER[displayedIdx];
  const totalBatches = getCommitteeBatchCount(displayedCommittee.members.length);
  const visibleMembers = getCommitteeBatchMembers(displayedCommittee.members, displayedPage);
  const desktopSlots = getDesktopStageSlots(visibleMembers.length, displayedIdx + displayedPage);

  const clearTransitionTimers = useCallback(() => {
    transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
    transitionTimersRef.current = [];
  }, []);

  /**
   * Core Video Transition Engine:
   * Current cards stagger-shrink to scale(0) -> brief clean "Our Team" beat ->
   * target committee/batch cards stagger-spring-pop from scale(0) to scale(1)!
   */
  const transitionStageTo = useCallback(
    (targetCommitteeIdx: number, targetPageIdx: number) => {
      const targetCommittee = SIX_COMMITTEES_ROSTER[targetCommitteeIdx];
      const safePage = normalizeBatchIndex(
        targetPageIdx,
        getCommitteeBatchCount(targetCommittee.members.length)
      );

      if (targetCommitteeIdx === displayedIdx && safePage === displayedPage && phase === "idle") {
        return;
      }

      clearTransitionTimers();
      setTouchRevealedId(null);

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        setDisplayedIdx(targetCommitteeIdx);
        setDisplayedPage(safePage);
        setPhase("idle");
        setCycleKey((k) => k + 1);
        return;
      }

      const currentCount = visibleMembers.length;
      const exitTotalMs = EXIT_DURATION_MS + Math.max(0, currentCount - 1) * EXIT_STAGGER_MS + 35;

      setPhase("exiting");

      const tSwap = window.setTimeout(() => {
        setDisplayedIdx(targetCommitteeIdx);
        setDisplayedPage(safePage);
        setPhase("entering");
        setCycleKey((k) => k + 1);

        const nextBatchCount = getCommitteeBatchMembers(
          targetCommittee.members,
          safePage
        ).length;
        const enterTotalMs =
          ENTER_DURATION_MS + Math.max(0, nextBatchCount - 1) * ENTER_STAGGER_MS + 30;

        const tDone = window.setTimeout(() => {
          setPhase("idle");
        }, enterTotalMs);
        transitionTimersRef.current.push(tDone);
      }, exitTotalMs);

      transitionTimersRef.current.push(tSwap);
    },
    [clearTransitionTimers, displayedIdx, displayedPage, phase, visibleMembers.length]
  );

  const handleSelectCommittee = useCallback(
    (idx: number) => {
      if (idx === selectedIdx) return;
      setSelectedIdx(idx);
      setShowFullRoster(false);
      transitionStageTo(idx, 0);
    },
    [selectedIdx, transitionStageTo]
  );

  const handleStepBatch = useCallback(
    (delta: number) => {
      if (totalBatches <= 1) return;
      const nextPage = normalizeBatchIndex(displayedPage + delta, totalBatches);
      transitionStageTo(displayedIdx, nextPage);
    },
    [displayedIdx, displayedPage, totalBatches, transitionStageTo]
  );

  const handleJumpBatch = useCallback(
    (pageIdx: number) => {
      if (pageIdx === displayedPage || totalBatches <= 1) return;
      transitionStageTo(displayedIdx, pageIdx);
    },
    [displayedIdx, displayedPage, totalBatches, transitionStageTo]
  );

  // Trigger initial bottom-to-top curtain reveal once section enters viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setHasEnteredView(true);
      setPhase("idle");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEnteredView(true);
          io.disconnect();
          const t = window.setTimeout(() => {
            setPhase((prev) => (prev === "initial" ? "idle" : prev));
          }, 920);
          transitionTimersRef.current.push(t);
        }
      },
      { threshold: 0.16 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Calm auto-cycle for large committees (> 5 members); auto-pauses on hover, drawer open, or off-screen
  useEffect(() => {
    if (
      !hasEnteredView ||
      totalBatches <= 1 ||
      isStageHovered ||
      isAutoPaused ||
      showFullRoster ||
      phase === "exiting"
    ) {
      return;
    }
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setTimeout(() => {
      const nextPage = normalizeBatchIndex(displayedPage + 1, totalBatches);
      transitionStageTo(displayedIdx, nextPage);
    }, AUTO_CYCLE_MS);

    return () => window.clearTimeout(timer);
  }, [
    hasEnteredView,
    totalBatches,
    isStageHovered,
    isAutoPaused,
    showFullRoster,
    phase,
    displayedIdx,
    displayedPage,
    cycleKey,
    transitionStageTo,
  ]);

  // Cleanup any in-flight transition timers & rAF on unmount
  useEffect(() => {
    return () => {
      clearTransitionTimers();
      if (spotRafRef.current !== null) cancelAnimationFrame(spotRafRef.current);
    };
  }, [clearTransitionTimers]);

  // Cache spotlight bounding rects on mouseenter & throttle mousemove to 1 rAF per frame (zero reflows!)
  const handleStageMouseEnter = useCallback(() => {
    setIsStageHovered(true);
    cachedRectsRef.current = {
      our: spotlightOurRef.current?.getBoundingClientRect() ?? null,
      team: spotlightTeamRef.current?.getBoundingClientRect() ?? null,
    };
  }, []);

  const handleStageMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    latestPointerRef.current.x = e.clientX;
    latestPointerRef.current.y = e.clientY;
    if (spotRafRef.current !== null) return;
    spotRafRef.current = requestAnimationFrame(() => {
      spotRafRef.current = null;
      const { x, y } = latestPointerRef.current;
      const { our, team } = cachedRectsRef.current;
      if (spotlightOurRef.current && our) {
        spotlightOurRef.current.style.setProperty("--spot-x", `${(x - our.left).toFixed(1)}px`);
        spotlightOurRef.current.style.setProperty("--spot-y", `${(y - our.top).toFixed(1)}px`);
      }
      if (spotlightTeamRef.current && team) {
        spotlightTeamRef.current.style.setProperty("--spot-x", `${(x - team.left).toFixed(1)}px`);
        spotlightTeamRef.current.style.setProperty("--spot-y", `${(y - team.top).toFixed(1)}px`);
      }
      if (spotlightWrapRef.current) {
        spotlightWrapRef.current.style.opacity = "1";
      }
    });
  }, []);

  const handleStageMouseLeave = useCallback(() => {
    setIsStageHovered(false);
    if (spotRafRef.current !== null) {
      cancelAnimationFrame(spotRafRef.current);
      spotRafRef.current = null;
    }
    if (spotlightWrapRef.current) {
      spotlightWrapRef.current.style.opacity = "0";
    }
  }, []);

  const batchStartNum = displayedPage * STAGE_BATCH_SIZE + 1;
  const batchEndNum = Math.min(
    displayedCommittee.members.length,
    batchStartNum + visibleMembers.length - 1
  );

  // Minimalist Set Switcher Bar (ONLY shown when a committee has > 5 members!)
  const renderMinimalBatchRail = (mobile = false) => {
    if (totalBatches <= 1) {
      return (
        <div
          className={`flex items-center justify-center gap-3 ${
            mobile ? "mt-5" : "mt-3"
          } text-[#6a494a]`}
        >
          <span className="h-px w-8 bg-[#4e0b0c]/16" />
          <span className="font-arch font-bold text-[10px] uppercase tracking-[0.2em]">
            {displayedCommittee.members.length} Members · Complete Wing
          </span>
          <span className="h-px w-8 bg-[#4e0b0c]/16" />
        </div>
      );
    }

    const progressPaused = isStageHovered || isAutoPaused || showFullRoster || phase !== "idle";

    return (
      <div
        className={`flex flex-wrap items-center justify-center gap-3 sm:gap-4 ${
          mobile ? "mt-6" : "mt-2"
        }`}
      >
        {/* Minimal Prev / Dots / Next Architectural Capsule */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[#4e0b0c]/16 bg-[#f8f5ef]/85 backdrop-blur-xs px-2.5 py-1.5 shadow-[0_8px_22px_-16px_rgba(78,11,12,0.35)]">
          <button
            type="button"
            onClick={() => handleStepBatch(-1)}
            aria-label="Previous committee members"
            className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#4e0b0c]/75 hover:text-[#4e0b0c] hover:bg-[#4e0b0c]/8 transition-colors cursor-pointer"
          >
            <ChevronLeft size={14} />
          </button>

          {/* Animated Hairline Progress Dots (Compact pill for active set) */}
          <div className="flex items-center gap-1.5 px-1" role="tablist" aria-label="Member sets">
            {Array.from({ length: totalBatches }).map((_, pageIdx) => {
              const isCurrent = pageIdx === displayedPage;
              return (
                <button
                  key={`${displayedCommittee.id}-page-${pageIdx}`}
                  type="button"
                  onClick={() => handleJumpBatch(pageIdx)}
                  aria-label={`Show set ${pageIdx + 1} of ${totalBatches}`}
                  aria-selected={isCurrent}
                  className={`relative h-[5px] rounded-full overflow-hidden transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${
                    isCurrent
                      ? "w-7 bg-[#4e0b0c]/18"
                      : "w-[5px] bg-[#4e0b0c]/26 hover:bg-[#4e0b0c]/55"
                  }`}
                >
                  {isCurrent && (
                    <span
                      key={`fill-${displayedCommittee.id}-${displayedPage}-${cycleKey}`}
                      style={{
                        animationPlayState: progressPaused ? "paused" : "running",
                      }}
                      className="committee-batch-fill absolute inset-0 rounded-full bg-[#4e0b0c]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => handleStepBatch(1)}
            aria-label="Next committee members"
            className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#4e0b0c]/75 hover:text-[#4e0b0c] hover:bg-[#4e0b0c]/8 transition-colors cursor-pointer"
          >
            <ChevronRight size={14} />
          </button>

          <span aria-hidden="true" className="h-3.5 w-px bg-[#4e0b0c]/15 mx-0.5" />

          <span className="font-arch font-bold text-[10px] tracking-[0.14em] text-[#5d4546] tabular-nums px-1">
            {String(batchStartNum).padStart(2, "0")}–{String(batchEndNum).padStart(2, "0")} /{" "}
            {displayedCommittee.members.length}
          </span>

          <button
            type="button"
            onClick={() => setIsAutoPaused((p) => !p)}
            aria-label={isAutoPaused ? "Resume auto-cycling members" : "Pause auto-cycling members"}
            title={isAutoPaused ? "Resume auto-cycle" : "Pause auto-cycle"}
            className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#6a494a] hover:text-[#4e0b0c] hover:bg-[#4e0b0c]/8 transition-colors cursor-pointer"
          >
            {isAutoPaused ? <Play size={11} /> : <Pause size={11} />}
          </button>
        </div>

        {/* Minimalist Expandable Full-Roster Toggle for Large Committees (e.g. 32 Members) */}
        <button
          type="button"
          onClick={() => setShowFullRoster((open) => !open)}
          aria-expanded={showFullRoster}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-arch font-bold text-[10px] uppercase tracking-[0.16em] transition-all duration-300 cursor-pointer ${
            showFullRoster
              ? "border-[#4e0b0c] bg-[#4e0b0c] text-[#f1ede4]"
              : "border-[#4e0b0c]/22 bg-transparent text-[#4e0b0c] hover:border-[#4e0b0c] hover:bg-[#4e0b0c]/6"
          }`}
        >
          <span>{showFullRoster ? "Close Roster" : `All ${displayedCommittee.members.length}`}</span>
          {showFullRoster ? <X size={12} /> : <ChevronDown size={12} />}
        </button>
      </div>
    );
  };

  return (
    <section
      id="six-committees"
      ref={sectionRef}
      data-nav-theme="alabaster"
      style={{ contentVisibility: "auto", containIntrinsicSize: "auto 760px" }}
      className="relative bg-[#f1ede4] text-[#2a1415] py-14 sm:py-22 lg:py-26 px-4 sm:px-10 overflow-x-clip"
    >
      <div className="max-w-[1320px] 2xl:max-w-[1440px] mx-auto">
        {/* =============================================================== */}
        {/* DESKTOP & LAPTOP (>= 1024px) — EXACT VIDEO CHOREOGRAPHY STAGE   */}
        {/* =============================================================== */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-8 xl:gap-12 items-center min-h-[640px]">
          {/* Left 4 cols: Editorial Headline + Interactive 6-Committee Directory with Wipe Cue */}
          <div className="lg:col-span-4 flex flex-col items-start">
            <h2 className="font-display font-semibold text-[clamp(2rem,2.7vw,2.65rem)] leading-[1.08] tracking-[-0.015em] text-[#2a1415] mb-9">
              Behind every debate
              <br />
              are our{" "}
              <span className="font-serif italic font-semibold text-[#4e0b0c]">committees</span>
            </h2>

            <div
              role="tablist"
              aria-label="Six RNSIT MUNSOC committees"
              className="w-full flex flex-col gap-5"
            >
              {SIX_COMMITTEES_ROSTER.map((committee, idx) => {
                const isActive = idx === selectedIdx;
                return (
                  <button
                    key={committee.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectCommittee(idx)}
                    className={`group text-left flex items-start gap-2.5 transition-all duration-300 cursor-pointer focus:outline-none ${
                      isActive ? "translate-x-1.5" : "hover:translate-x-1"
                    }`}
                  >
                    {/* Active Old Bordeaux Dot (Exact video frame 00:02.667 cue) */}
                    <span
                      aria-hidden="true"
                      className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 transition-all duration-300 ${
                        isActive
                          ? "bg-[#4e0b0c] scale-100 opacity-100"
                          : "bg-[#4e0b0c]/40 scale-0 opacity-0 group-hover:scale-75 group-hover:opacity-60"
                      }`}
                    />
                    <span className="flex flex-col">
                      <span className="inline-flex items-baseline gap-2.5">
                        {/* Left-to-Right Active Title Reveal Wipe (Exact video frame 00:02.667!) */}
                        <span
                          key={isActive ? `active-${committee.id}` : `rest-${committee.id}`}
                          className={`font-serif font-semibold text-[1.42rem] xl:text-[1.55rem] leading-[1.12] transition-colors duration-300 ${
                            isActive
                              ? "committee-title-wipe text-[#4e0b0c]"
                              : "text-[#2a1415]/68 group-hover:text-[#4e0b0c]"
                          }`}
                        >
                          {committee.name}
                        </span>
                        <span
                          className={`font-arch text-[10px] tracking-[0.14em] tabular-nums transition-colors duration-300 ${
                            isActive
                              ? "text-[#4e0b0c]/75 font-bold"
                              : "text-[#6a494a]/48 group-hover:text-[#4e0b0c]/65"
                          }`}
                        >
                          {String(committee.members.length).padStart(2, "0")}
                        </span>
                      </span>
                      <span
                        className={`font-body text-xs xl:text-[0.82rem] leading-snug mt-0.5 transition-colors duration-300 ${
                          isActive ? "text-[#5d4546]" : "text-[#5d4546]/62"
                        }`}
                      >
                        {committee.tagline}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quiet Active Wing Mandate Footnote */}
            <div className="mt-8 pt-5 border-t border-[#4e0b0c]/14 w-full max-w-[330px]">
              <p className="font-arch font-bold text-[10.5px] uppercase tracking-[0.18em] text-[#6a494a]">
                Wing {selectedCommittee.shortNum} · {selectedCommittee.members.length} Members
              </p>
              <p className="font-body text-[0.88rem] leading-[1.58] text-[#5d4546] mt-1.5">
                {selectedCommittee.summary}
              </p>
            </div>
          </div>

          {/* Right 8 cols: Cursor-Spotlight "Our Team" + Adaptive Staggered Portrait Stage */}
          <div
            className="lg:col-span-8 flex flex-col items-center"
            onMouseEnter={handleStageMouseEnter}
            onMouseMove={handleStageMouseMove}
            onMouseLeave={handleStageMouseLeave}
          >
            <div
              ref={desktopCollageRef}
              className="relative w-full min-h-[560px] xl:min-h-[625px] flex items-center justify-center select-none"
            >
              {/* Giant Editorial Italic Serif "Our Team" — Base Ink + Cursor Radial Spotlight Layer */}
              <div
                aria-hidden="true"
                className="pointer-events-none relative z-10 w-full flex flex-col items-center justify-center"
              >
                {/* Base Deep Espresso Typography */}
                <div className="w-full flex flex-col items-center justify-center text-[#261112]">
                  <span className="font-serif italic font-semibold text-[clamp(8.2rem,13.5vw,13.8rem)] leading-[0.82] tracking-[-0.03em] self-end pr-[12%]">
                    Our
                  </span>
                  <span className="font-serif italic font-semibold text-[clamp(9.4rem,15.5vw,15.8rem)] leading-[0.78] tracking-[-0.035em] -mt-3">
                    Team
                  </span>
                </div>

                {/* Real-Time Cursor-Tracked Old Bordeaux & Sky-Slate Spotlight Inside Each Letter Stroke! */}
                <div
                  ref={spotlightWrapRef}
                  style={{ opacity: 0 }}
                  className="absolute inset-0 w-full flex flex-col items-center justify-center transition-opacity duration-300"
                >
                  <span
                    ref={spotlightOurRef}
                    className="our-team-spotlight-text font-serif italic font-semibold text-[clamp(8.2rem,13.5vw,13.8rem)] leading-[0.82] tracking-[-0.03em] self-end pr-[12%]"
                  >
                    Our
                  </span>
                  <span
                    ref={spotlightTeamRef}
                    className="our-team-spotlight-text font-serif italic font-semibold text-[clamp(9.4rem,15.5vw,15.8rem)] leading-[0.78] tracking-[-0.035em] -mt-3"
                  >
                    Team
                  </span>
                </div>
              </div>

              {/* Adaptive Overlapping Old-Bordeaux Portrait Cards (Handles 1..5 cleanly!) */}
              <div
                key={`${displayedCommittee.id}-batch-${displayedPage}`}
                className="absolute inset-0 z-20 pointer-events-none"
              >
                {hasEnteredView &&
                  visibleMembers.map((member, slotIdx) => {
                    const slot = desktopSlots[slotIdx];
                    if (!slot) return null;
                    return (
                      <div
                        key={member.id}
                        className={`committee-parallax-slot absolute pointer-events-auto ${slot.posClass} hover:z-30`}
                      >
                        <CommitteeVideoPortraitCard
                          member={member}
                          phase={phase}
                          slotIdx={slotIdx}
                        />
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Minimalist Set Switcher & Full Roster Trigger for Committees with > 5 Members */}
            {renderMinimalBatchRail(false)}
          </div>
        </div>

        {/* =============================================================== */}
        {/* MOBILE & TABLET (< 1024px) — 3x2 GRID + ADAPTIVE VIDEO STAGE    */}
        {/* =============================================================== */}
        <div className="lg:hidden flex flex-col items-center">
          <div className="w-full max-w-[540px] mb-5 sm:mb-6">
            <h2 className="font-display font-semibold text-[clamp(1.65rem,6.8vw,2.35rem)] leading-[1.08] tracking-[-0.015em] text-[#2a1415]">
              Behind every debate
              <br />
              are our{" "}
              <span className="font-serif italic font-semibold text-[#4e0b0c]">committees</span>
            </h2>
          </div>

          {/* 3x2 Segmented Bordered Committee Grid Selector */}
          <div
            role="tablist"
            aria-label="Select committee"
            className="w-full max-w-[540px] grid grid-cols-3 border border-[#4e0b0c]/18 rounded-[6px] overflow-hidden bg-[#f8f6f2] shadow-[0_10px_24px_-18px_rgba(78,11,12,0.28)]"
          >
            {SIX_COMMITTEES_ROSTER.map((committee, idx) => {
              const isActive = idx === selectedIdx;
              return (
                <button
                  key={committee.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectCommittee(idx)}
                  className={`py-2.5 px-1.5 sm:px-3 text-center font-serif font-semibold text-[0.78rem] min-[400px]:text-[0.88rem] sm:text-base leading-tight border-b border-r border-[#4e0b0c]/14 [&:nth-child(3n)]:border-r-0 [&:nth-child(n+4)]:border-b-0 transition-colors duration-250 cursor-pointer ${
                    isActive
                      ? "bg-[#4e0b0c] text-[#f1ede4]"
                      : "bg-[#f8f6f2] text-[#2a1415] hover:bg-[#e8e0d0]/70"
                  }`}
                >
                  <span>{committee.shortTabLabel}</span>
                  <span
                    className={`ml-1 font-arch text-[9px] tabular-nums ${
                      isActive ? "text-[#d4c8b2]" : "text-[#6a494a]/65"
                    }`}
                  >
                    {committee.members.length}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="w-full max-w-[540px] text-center font-body text-xs sm:text-sm text-[#5d4546] mt-3.5 mb-7 sm:mb-9">
            <strong className="font-semibold text-[#4e0b0c]">{selectedCommittee.name}</strong> —{" "}
            {selectedCommittee.tagline}
          </p>

          {/* Adaptive Staggered Portrait Collage Over Monumental "Our Team" */}
          <div className="relative w-full max-w-[500px] py-2">
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-x-0 top-[34%] flex flex-col items-center justify-center text-[#261112] z-10"
            >
              <span className="font-serif italic font-semibold text-[clamp(4.4rem,22vw,7.4rem)] leading-[0.82] tracking-[-0.03em] translate-x-6">
                Our
              </span>
              <span className="font-serif italic font-semibold text-[clamp(4.9rem,24vw,8.2rem)] leading-[0.78] tracking-[-0.035em] -mt-1">
                Team
              </span>
            </div>

            <div
              key={`${displayedCommittee.id}-mob-${displayedPage}`}
              className="relative z-20 flex flex-col gap-5 sm:gap-7"
            >
              {/* Adaptive Mobile Rows for 1..5 members */}
              {visibleMembers.length <= 2 ? (
                <div className="grid grid-cols-2 gap-6 sm:gap-10 px-2 sm:px-4 items-start py-6">
                  {visibleMembers.map((member, slotIdx) => (
                    <div key={member.id} className={slotIdx === 1 ? "mt-8" : ""}>
                      <CommitteeVideoPortraitCard
                        member={member}
                        phase={phase}
                        slotIdx={slotIdx}
                        compact
                        isTouchRevealed={touchRevealedId === member.id}
                        onTouchToggle={() =>
                          setTouchRevealedId((cur) => (cur === member.id ? null : member.id))
                        }
                      />
                    </div>
                  ))}
                </div>
              ) : visibleMembers.length === 3 ? (
                <>
                  <div className="grid grid-cols-2 gap-6 sm:gap-10 px-2 sm:px-4 items-start">
                    <div>
                      <CommitteeVideoPortraitCard
                        member={visibleMembers[0]}
                        phase={phase}
                        slotIdx={0}
                        compact
                        isTouchRevealed={touchRevealedId === visibleMembers[0].id}
                        onTouchToggle={() =>
                          setTouchRevealedId((cur) =>
                            cur === visibleMembers[0].id ? null : visibleMembers[0].id
                          )
                        }
                      />
                    </div>
                    <div className="mt-5 sm:mt-7">
                      <CommitteeVideoPortraitCard
                        member={visibleMembers[1]}
                        phase={phase}
                        slotIdx={1}
                        compact
                        isTouchRevealed={touchRevealedId === visibleMembers[1].id}
                        onTouchToggle={() =>
                          setTouchRevealedId((cur) =>
                            cur === visibleMembers[1].id ? null : visibleMembers[1].id
                          )
                        }
                      />
                    </div>
                  </div>
                  <div className="flex justify-center mt-2">
                    <div className="w-[48%] sm:w-[45%]">
                      <CommitteeVideoPortraitCard
                        member={visibleMembers[2]}
                        phase={phase}
                        slotIdx={2}
                        compact
                        isTouchRevealed={touchRevealedId === visibleMembers[2].id}
                        onTouchToggle={() =>
                          setTouchRevealedId((cur) =>
                            cur === visibleMembers[2].id ? null : visibleMembers[2].id
                          )
                        }
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-6 sm:gap-10 px-2 sm:px-4 items-start">
                    <div>
                      <CommitteeVideoPortraitCard
                        member={visibleMembers[0]}
                        phase={phase}
                        slotIdx={0}
                        compact
                        isTouchRevealed={touchRevealedId === visibleMembers[0].id}
                        onTouchToggle={() =>
                          setTouchRevealedId((cur) =>
                            cur === visibleMembers[0].id ? null : visibleMembers[0].id
                          )
                        }
                      />
                    </div>
                    {visibleMembers[1] && (
                      <div className="mt-4 sm:mt-6">
                        <CommitteeVideoPortraitCard
                          member={visibleMembers[1]}
                          phase={phase}
                          slotIdx={1}
                          compact
                          isTouchRevealed={touchRevealedId === visibleMembers[1].id}
                          onTouchToggle={() =>
                            setTouchRevealedId((cur) =>
                              cur === visibleMembers[1].id ? null : visibleMembers[1].id
                            )
                          }
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-6 sm:gap-10 px-1 sm:px-2 items-start">
                    {visibleMembers[2] && (
                      <div>
                        <CommitteeVideoPortraitCard
                          member={visibleMembers[2]}
                          phase={phase}
                          slotIdx={2}
                          compact
                          isTouchRevealed={touchRevealedId === visibleMembers[2].id}
                          onTouchToggle={() =>
                            setTouchRevealedId((cur) =>
                              cur === visibleMembers[2].id ? null : visibleMembers[2].id
                            )
                          }
                        />
                      </div>
                    )}
                    {visibleMembers[3] && (
                      <div className="mt-5 sm:mt-7">
                        <CommitteeVideoPortraitCard
                          member={visibleMembers[3]}
                          phase={phase}
                          slotIdx={3}
                          compact
                          isTouchRevealed={touchRevealedId === visibleMembers[3].id}
                          onTouchToggle={() =>
                            setTouchRevealedId((cur) =>
                              cur === visibleMembers[3].id ? null : visibleMembers[3].id
                            )
                          }
                        />
                      </div>
                    )}
                  </div>

                  {visibleMembers[4] && (
                    <div className="flex justify-center -mt-1">
                      <div className="w-[46%] sm:w-[44%]">
                        <CommitteeVideoPortraitCard
                          member={visibleMembers[4]}
                          phase={phase}
                          slotIdx={4}
                          compact
                          isTouchRevealed={touchRevealedId === visibleMembers[4].id}
                          onTouchToggle={() =>
                            setTouchRevealedId((cur) =>
                              cur === visibleMembers[4].id ? null : visibleMembers[4].id
                            )
                          }
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <p className="mt-3 text-[11px] font-serif italic text-[#6a494a]/75">
            Tap any portrait to reveal name &amp; designation
          </p>

          {renderMinimalBatchRail(true)}
        </div>

        {/* =============================================================== */}
        {/* EXPANDABLE MINIMALIST FULL-ROSTER DRAWER (For 30+ Committees)   */}
        {/* =============================================================== */}
        {showFullRoster && displayedCommittee.members.length > STAGE_BATCH_SIZE && (
          <div className="animate-modal-sheet mt-10 sm:mt-14 pt-8 border-t border-[#4e0b0c]/14">
            <div className="flex flex-wrap items-baseline justify-between gap-3 mb-6">
              <div>
                <p className="font-arch font-bold text-[10.5px] uppercase tracking-[0.2em] text-[#6a494a]">
                  Complete Wing Roster
                </p>
                <h3 className="font-display font-semibold text-xl sm:text-2xl text-[#4e0b0c] mt-0.5">
                  {displayedCommittee.name}{" "}
                  <span className="font-serif italic font-normal text-[#6a494a]">
                    ({displayedCommittee.members.length} Members)
                  </span>
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowFullRoster(false)}
                className="editorial-link inline-flex items-center gap-1.5 font-arch font-bold text-[10.5px] uppercase tracking-[0.16em] text-[#4e0b0c] cursor-pointer"
              >
                <span>Collapse</span>
                <X size={13} />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
              {displayedCommittee.members.map((member, idx) => (
                <div key={`full-${member.id}`} className="flex flex-col">
                  <CommitteeVideoPortraitCard
                    member={member}
                    phase="entering"
                    slotIdx={Math.min(idx, 10)}
                    compact
                    isTouchRevealed={touchRevealedId === `full-${member.id}`}
                    onTouchToggle={() =>
                      setTouchRevealedId((cur) =>
                        cur === `full-${member.id}` ? null : `full-${member.id}`
                      )
                    }
                  />
                  <div className="mt-2 px-0.5">
                    <p className="font-display font-semibold text-xs sm:text-[0.84rem] text-[#4e0b0c] leading-tight truncate">
                      {member.name}
                    </p>
                    <p className="font-serif italic text-[11px] sm:text-xs text-[#6a494a] leading-tight truncate">
                      {member.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
