import { useEffect, useRef, useState } from "react";
import { SIX_COMMITTEES_ROSTER, type TeamMember } from "../data/teamData";
import { getGsap } from "../lib/gsapSetup";
import { MemberPortrait } from "./MemberPortrait";

/**
 * Curated desktop portrait positions floating organically around the monumental "Our Team"
 * italic serif typography — faithful to the editorial collage reference layout!
 * Slot 0 is reserved for the committee's Team Lead (prominently crowned over the 'O').
 */
const DESKTOP_COLLAGE_SLOTS = [
  {
    // Slot 0: TEAM LEAD — top-left overlapping the upper curve of "Our"
    posClass: "top-[2%] left-[21%] w-[26.5%]",
    tiltClass: "-rotate-[1.4deg]",
    parallaxY: -22,
  },
  {
    // Slot 1: Member 2 — top-right above the "r" of "Our"
    posClass: "top-[0%] right-[1%] w-[23.5%]",
    tiltClass: "rotate-[1.6deg]",
    parallaxY: 26,
  },
  {
    // Slot 2: Member 3 — nested right-center between "Our" and "Team"
    posClass: "top-[34%] left-[55%] w-[23.5%]",
    tiltClass: "-rotate-[1.2deg]",
    parallaxY: -18,
  },
  {
    // Slot 3: Member 4 — lower-left anchored across "T / e" of "Team"
    posClass: "bottom-[10%] left-[8%] w-[25%]",
    tiltClass: "rotate-[1.2deg]",
    parallaxY: 22,
  },
  {
    // Slot 4: Member 5 — bottom-right over the "m" of "Team"
    posClass: "bottom-[3%] right-[1%] w-[22.5%]",
    tiltClass: "-rotate-[1.5deg]",
    parallaxY: -16,
  },
] as const;

function CommitteePortraitPlate({
  member,
  delayMs,
  compact = false,
}: {
  member: TeamMember;
  delayMs: number;
  compact?: boolean;
}) {
  return (
    <div
      style={{ animationDelay: `${delayMs}ms` }}
      className={`animate-committee-plate group relative aspect-[4/4.25] w-full overflow-hidden bg-[#5a0d10] shadow-[0_22px_45px_-22px_rgba(42,20,21,0.55)] transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.06] hover:rotate-0 hover:z-30 ${
        member.isLead
          ? "ring-2 ring-[#4e0b0c] shadow-[0_26px_54px_-20px_rgba(78,11,12,0.65)]"
          : "ring-1 ring-[#4e0b0c]/20"
      }`}
    >
      {/* Signature Old Bordeaux Framed Portrait */}
      <MemberPortrait
        member={member}
        variant="bordeaux"
        className="w-full h-full transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
      />

      {/* Crisp Dark Gradient Bottom Scrim for Name & Role Legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#1f0405]/92 via-[#1f0405]/20 to-transparent pointer-events-none" />

      {/* Team Lead Hierarchy Ribbon */}
      {member.isLead && (
        <span
          className={`absolute top-2 left-2 bg-[#f1ede4] text-[#4e0b0c] font-arch font-bold uppercase tracking-[0.14em] rounded-[2px] shadow-sm ${
            compact ? "text-[8.5px] px-1.5 py-0.5" : "text-[9.5px] px-2 py-0.5"
          }`}
        >
          Team Lead
        </span>
      )}

      {/* Member Name & Role Anchored Bottom-Left (Matching Reference Image 2!) */}
      <div className={`absolute inset-x-0 bottom-0 ${compact ? "p-2.5" : "p-3 sm:p-3.5"}`}>
        <p
          className={`font-display font-semibold text-[#f1ede4] leading-tight truncate ${
            compact ? "text-xs min-[400px]:text-sm" : "text-sm xl:text-[0.98rem]"
          }`}
        >
          {member.name}
        </p>
        <p
          className={`font-serif italic text-[#d4c8b2] leading-tight truncate ${
            compact ? "text-[11px] min-[400px]:text-xs" : "text-xs xl:text-[0.86rem]"
          }`}
        >
          {member.role}
        </p>
      </div>
    </div>
  );
}

/**
 * SIX COMMITTEES SECTION ("Our Team" Editorial Showcase):
 * - Desktop / Laptop (>= 1024px): Exact composition from Reference Image 1 — left interactive
 *   directory of all 6 MUNSOC committees with Old Bordeaux active dot (`•`) & taglines, paired
 *   with monumental italic serif `"Our Team"` typography on the right overlaid with 5 scattered
 *   Old-Bordeaux framed portraits (highlighting each committee's Team Lead + members) with subtle
 *   scroll parallax.
 * - Mobile & Tablet (< 1024px): Exact composition from Reference Image 2 — crisp 3x2 bordered
 *   committee selector grid (solid Deep Old Bordeaux active cell) directly above the staggered
 *   2-2-1 portrait collage overlapping monumental `"Our Team"` typography.
 */
export function SixCommitteesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const desktopCollageRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const activeCommittee = SIX_COMMITTEES_ROSTER[activeIdx];
  const visibleMembers = activeCommittee.members.slice(0, 5);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        if (!desktopCollageRef.current) return;
        const nodes = gsap.utils.toArray<HTMLElement>(".committee-parallax-slot");
        nodes.forEach((node, idx) => {
          const shift = DESKTOP_COLLAGE_SLOTS[idx]?.parallaxY ?? 18;
          gsap.fromTo(
            node,
            { y: shift },
            {
              y: -shift,
              ease: "none",
              scrollTrigger: {
                trigger: desktopCollageRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.7,
              },
            }
          );
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="six-committees"
      ref={sectionRef}
      data-nav-theme="alabaster"
      className="relative bg-[#f1ede4] text-[#2a1415] py-14 sm:py-22 lg:py-28 px-4 sm:px-10 overflow-x-clip"
    >
      <div className="max-w-[1320px] 2xl:max-w-[1440px] mx-auto">
        {/* =============================================================== */}
        {/* DESKTOP & LAPTOP (>= 1024px) — REFERENCE IMAGE 1 LAYOUT         */}
        {/* =============================================================== */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-8 xl:gap-12 items-center min-h-[620px]">
          {/* Left 4 cols: Editorial Headline + Interactive 6-Committee Vertical List */}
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
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={committee.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIdx(idx)}
                    className={`group text-left flex items-start gap-2.5 transition-all duration-300 cursor-pointer focus:outline-none ${
                      isActive ? "translate-x-1.5" : "hover:translate-x-1"
                    }`}
                  >
                    {/* Active Crimson/Bordeaux Bullet Dot (Exact Image 1 cue!) */}
                    <span
                      aria-hidden="true"
                      className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 transition-all duration-300 ${
                        isActive
                          ? "bg-[#4e0b0c] scale-100 opacity-100"
                          : "bg-[#4e0b0c]/40 scale-0 opacity-0 group-hover:scale-75 group-hover:opacity-60"
                      }`}
                    />
                    <span className="flex flex-col">
                      <span
                        className={`font-serif font-semibold text-[1.42rem] xl:text-[1.55rem] leading-[1.12] transition-colors duration-300 ${
                          isActive
                            ? "text-[#4e0b0c]"
                            : "text-[#2a1415]/68 group-hover:text-[#4e0b0c]"
                        }`}
                      >
                        {committee.name}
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
                Wing {activeCommittee.shortNum} · {activeCommittee.members.length} Featured Seats
              </p>
              <p className="font-body text-[0.88rem] leading-[1.58] text-[#5d4546] mt-1.5">
                {activeCommittee.summary}
              </p>
            </div>
          </div>

          {/* Right 8 cols: Monumental "Our Team" Serif Display + 5 Overlapping Bordeaux Portraits */}
          <div
            ref={desktopCollageRef}
            className="lg:col-span-8 relative min-h-[560px] xl:min-h-[630px] flex items-center justify-center select-none"
          >
            {/* Giant Editorial Italic Serif "Our Team" Backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none relative z-10 w-full flex flex-col items-center justify-center text-[#261112]"
            >
              <span className="font-serif italic font-semibold text-[clamp(8.2rem,13.5vw,13.8rem)] leading-[0.82] tracking-[-0.03em] self-end pr-[12%]">
                Our
              </span>
              <span className="font-serif italic font-semibold text-[clamp(9.4rem,15.5vw,15.8rem)] leading-[0.78] tracking-[-0.035em] -mt-3">
                Team
              </span>
            </div>

            {/* 5 Scattered Overlapping Old-Bordeaux Framed Portraits (Team Lead + Committee Members) */}
            <div key={activeCommittee.id} className="absolute inset-0 z-20 pointer-events-none">
              {visibleMembers.map((member, slotIdx) => {
                const slot = DESKTOP_COLLAGE_SLOTS[slotIdx];
                if (!slot) return null;
                return (
                  <div
                    key={member.id}
                    className={`committee-parallax-slot absolute pointer-events-auto ${slot.posClass} ${slot.tiltClass} transition-transform duration-500 hover:z-30 will-change-transform`}
                  >
                    <CommitteePortraitPlate member={member} delayMs={slotIdx * 65} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* =============================================================== */}
        {/* MOBILE & TABLET (< 1024px) — EXACT REFERENCE IMAGE 2 LAYOUT     */}
        {/* =============================================================== */}
        <div className="lg:hidden flex flex-col items-center">
          {/* Editorial Headline */}
          <div className="w-full max-w-[540px] mb-5 sm:mb-6">
            <h2 className="font-display font-semibold text-[clamp(1.65rem,6.8vw,2.35rem)] leading-[1.08] tracking-[-0.015em] text-[#2a1415]">
              Behind every debate
              <br />
              are our{" "}
              <span className="font-serif italic font-semibold text-[#4e0b0c]">committees</span>
            </h2>
          </div>

          {/* Exact 3x2 Segmented Bordered Committee Grid Selector (Image 2!) */}
          <div
            role="tablist"
            aria-label="Select committee"
            className="w-full max-w-[540px] grid grid-cols-3 border border-[#4e0b0c]/18 rounded-[6px] overflow-hidden bg-[#f8f6f2] shadow-[0_10px_24px_-18px_rgba(78,11,12,0.28)]"
          >
            {SIX_COMMITTEES_ROSTER.map((committee, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={committee.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIdx(idx)}
                  className={`py-2.5 px-1.5 sm:px-3 text-center font-serif font-semibold text-[0.78rem] min-[400px]:text-[0.88rem] sm:text-base leading-tight border-b border-r border-[#4e0b0c]/14 [&:nth-child(3n)]:border-r-0 [&:nth-child(n+4)]:border-b-0 transition-colors duration-250 cursor-pointer ${
                    isActive
                      ? "bg-[#4e0b0c] text-[#f1ede4]"
                      : "bg-[#f8f6f2] text-[#2a1415] hover:bg-[#e8e0d0]/70"
                  }`}
                >
                  {committee.shortTabLabel}
                </button>
              );
            })}
          </div>

          {/* Concise Active Committee Subtitle */}
          <p className="w-full max-w-[540px] text-center font-body text-xs sm:text-sm text-[#5d4546] mt-3.5 mb-7 sm:mb-9">
            <strong className="font-semibold text-[#4e0b0c]">{activeCommittee.name}</strong> —{" "}
            {activeCommittee.tagline}
          </p>

          {/* Staggered 2-2-1 Portrait Collage Overlapping Giant "Our Team" Typography (Image 2!) */}
          <div className="relative w-full max-w-[500px] py-2">
            {/* Giant "Our Team" Italic Serif Centered Behind Middle Portraits */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-x-0 top-[36%] flex flex-col items-center justify-center text-[#261112] z-10"
            >
              <span className="font-serif italic font-semibold text-[clamp(4.4rem,22vw,7.4rem)] leading-[0.82] tracking-[-0.03em] translate-x-6">
                Our
              </span>
              <span className="font-serif italic font-semibold text-[clamp(4.9rem,24vw,8.2rem)] leading-[0.78] tracking-[-0.035em] -mt-1">
                Team
              </span>
            </div>

            <div key={activeCommittee.id} className="relative z-20 flex flex-col gap-5 sm:gap-7">
              {/* Row 1: Team Lead (Left) + Member 2 (Right, slightly offset down) */}
              <div className="grid grid-cols-2 gap-6 sm:gap-10 px-2 sm:px-4 items-start">
                <div>
                  <CommitteePortraitPlate member={visibleMembers[0]} delayMs={0} compact />
                </div>
                <div className="mt-4 sm:mt-6">
                  <CommitteePortraitPlate member={visibleMembers[1]} delayMs={70} compact />
                </div>
              </div>

              {/* Row 2: Member 3 (Left) + Member 4 (Right) overlapping "Our Team" */}
              <div className="grid grid-cols-2 gap-6 sm:gap-10 px-1 sm:px-2 items-start">
                <div>
                  <CommitteePortraitPlate member={visibleMembers[2]} delayMs={140} compact />
                </div>
                <div className="mt-5 sm:mt-7">
                  <CommitteePortraitPlate member={visibleMembers[3]} delayMs={210} compact />
                </div>
              </div>

              {/* Row 3: Member 5 Centered Anchoring the Base of "Team" */}
              {visibleMembers[4] && (
                <div className="flex justify-center -mt-1">
                  <div className="w-[46%] sm:w-[44%]">
                    <CommitteePortraitPlate member={visibleMembers[4]} delayMs={280} compact />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
