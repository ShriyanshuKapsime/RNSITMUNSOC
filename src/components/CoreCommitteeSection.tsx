import { useEffect, useRef } from "react";
import {
  CORE_COMMITTEE_LEADERS,
  CORE_COMMITTEE_SECRETARIAT,
  type TeamMember,
} from "../data/teamData";
import { CINEMA_EASE, getGsap } from "../lib/gsapSetup";
import { MemberPortrait } from "./MemberPortrait";

const SECRETARIAT_VARIANTS: readonly ("bordeaux" | "mauve" | "slate")[] = [
  "bordeaux",
  "mauve",
  "slate",
];

// Split the 17 Core Secretariat members into 3 visually balanced parallax columns (6 / 5 / 6) on desktop
const DESKTOP_COL_LEFT = CORE_COMMITTEE_SECRETARIAT.filter((_, idx) => idx % 3 === 0); // 6 members
const DESKTOP_COL_MID = CORE_COMMITTEE_SECRETARIAT.filter((_, idx) => idx % 3 === 2); // 5 members (recessed center)
const DESKTOP_COL_RIGHT = CORE_COMMITTEE_SECRETARIAT.filter((_, idx) => idx % 3 === 1); // 6 members

function CoreExecutiveCard({
  member,
  isPresident,
}: {
  member: TeamMember;
  isPresident: boolean;
}) {
  return (
    <article
      className={`group relative rounded-[22px] sm:rounded-[26px] overflow-hidden bg-[#f8f6f2] border border-[#4e0b0c]/18 shadow-[0_28px_60px_-34px_rgba(78,11,12,0.34)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 ${
        isPresident ? "ring-1 ring-[#4e0b0c]/20" : ""
      }`}
    >
      {/* Portrait Frame */}
      <div className="relative aspect-[4/4.6] overflow-hidden bg-[#4e0b0c]">
        <MemberPortrait
          member={member}
          variant={isPresident ? "bordeaux" : "mauve"}
          className="w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2a0506]/82 via-[#2a0506]/12 to-transparent pointer-events-none" />

        {/* Hierarchy Rank Seal */}
        <span
          className={`absolute top-3 left-3 sm:top-4 sm:left-4 inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 rounded-[3px] font-arch font-bold text-[10px] sm:text-[11px] uppercase tracking-[0.16em] shadow-sm ${
            isPresident
              ? "bg-[#4e0b0c] text-[#f1ede4] border border-[#d4c8b2]/35"
              : "bg-[#f1ede4]/94 text-[#4e0b0c]"
          }`}
        >
          <span>{member.seatNo}</span>
          <span className="opacity-45">·</span>
          <span>{isPresident ? "President" : "Vice President"}</span>
        </span>

        {/* Anchored Executive Nameplate */}
        <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-6 text-[#f1ede4]">
          <p className="font-arch font-semibold text-[10px] sm:text-xs uppercase tracking-[0.16em] text-[#d4c8b2]">
            {member.wing}
          </p>
          <h3 className="font-display font-bold text-lg min-[400px]:text-xl sm:text-3xl leading-tight mt-0.5 text-[#f1ede4]">
            {member.name}
          </h3>
          <p className="font-serif italic text-sm sm:text-lg text-[#d4c8b2] mt-0.5">
            {member.role}
          </p>
        </div>
      </div>
    </article>
  );
}

function CoreSecretariatCard({
  member,
  colorIdx,
}: {
  member: TeamMember;
  colorIdx: number;
}) {
  const variant = SECRETARIAT_VARIANTS[colorIdx % SECRETARIAT_VARIANTS.length];
  return (
    <article className="group relative rounded-[18px] sm:rounded-[20px] overflow-hidden bg-[#f8f6f2] border border-[#4e0b0c]/14 shadow-[0_20px_44px_-30px_rgba(78,11,12,0.28)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_26px_54px_-28px_rgba(78,11,12,0.38)]">
      <div className="relative aspect-[4/4.75] overflow-hidden bg-[#4e0b0c]">
        <MemberPortrait
          member={member}
          variant={variant}
          className="w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2a0506]/78 via-transparent to-transparent pointer-events-none" />

        <span className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 font-monument font-bold text-[11px] sm:text-xs text-[#f1ede4]/85 bg-[#2a0506]/55 backdrop-blur-[2px] px-2 py-0.5 rounded-full">
          {member.seatNo}
        </span>

        {member.wing && (
          <span className="absolute bottom-2.5 left-3 right-3 font-arch font-bold text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.14em] text-[#d4c8b2] truncate">
            {member.wing}
          </span>
        )}
      </div>

      <div className="p-3 sm:p-4 bg-[#f8f6f2]">
        <h4 className="font-display font-bold text-sm min-[400px]:text-base sm:text-lg leading-snug text-[#4e0b0c] truncate">
          {member.name}
        </h4>
        <p className="font-serif italic font-medium text-xs min-[400px]:text-sm sm:text-[0.98rem] text-[#6a494a] leading-snug mt-0.5 line-clamp-1">
          {member.role}
        </p>
      </div>
    </article>
  );
}

/**
 * CORE COMMITTEE SECTION (19 Members Total):
 * - Clear Diplomatic Hierarchy: Apex Tier (President & Vice President) crowned above the
 *   17-member Core Secretariat.
 * - Theme-matched opposing-speed GSAP scroll parallax across 3 staggered columns on Desktop/Laptop
 *   (>= 1024px) with a drifting monumental watermark, gracefully flattening into a clean 2-column
 *   editorial grid on Mobile & Tablet (< 1024px) with zero awkward drag or overlap.
 */
export function CoreCommitteeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const presRef = useRef<HTMLDivElement>(null);
  const vpRef = useRef<HTMLDivElement>(null);
  const parallaxStageRef = useRef<HTMLDivElement>(null);
  const colLeftRef = useRef<HTMLDivElement>(null);
  const colMidRef = useRef<HTMLDivElement>(null);
  const colRightRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      // Crisp header reveal
      gsap.from(".core-head-reveal", {
        y: 28,
        opacity: 0,
        duration: 0.95,
        stagger: 0.1,
        ease: CINEMA_EASE,
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });

      // Desktop / Laptop multi-speed opposing parallax (clean non-overlapping 2-col grid on mobile!)
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        if (presRef.current && vpRef.current) {
          gsap.fromTo(
            presRef.current,
            { y: 18 },
            {
              y: -24,
              ease: "none",
              scrollTrigger: {
                trigger: presRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.65,
              },
            }
          );
          gsap.fromTo(
            vpRef.current,
            { y: 42 },
            {
              y: -10,
              ease: "none",
              scrollTrigger: {
                trigger: vpRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.65,
              },
            }
          );
        }

        if (parallaxStageRef.current && colLeftRef.current && colMidRef.current && colRightRef.current) {
          // Left column ascends briskly
          gsap.fromTo(
            colLeftRef.current,
            { y: 44 },
            {
              y: -52,
              ease: "none",
              scrollTrigger: {
                trigger: parallaxStageRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.75,
              },
            }
          );
          // Center column counter-drifts gently downward for signature editorial parallax depth
          gsap.fromTo(
            colMidRef.current,
            { y: -32 },
            {
              y: 48,
              ease: "none",
              scrollTrigger: {
                trigger: parallaxStageRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.75,
              },
            }
          );
          // Right column ascends at a distinct offset cadence
          gsap.fromTo(
            colRightRef.current,
            { y: 60 },
            {
              y: -60,
              ease: "none",
              scrollTrigger: {
                trigger: parallaxStageRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.75,
              },
            }
          );
        }

        if (watermarkRef.current && parallaxStageRef.current) {
          gsap.fromTo(
            watermarkRef.current,
            { y: -40 },
            {
              y: 90,
              ease: "none",
              scrollTrigger: {
                trigger: parallaxStageRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.85,
              },
            }
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const [president, vicePresident] = CORE_COMMITTEE_LEADERS;

  return (
    <section
      id="core-committee"
      ref={sectionRef}
      data-nav-theme="linen"
      className="relative bg-[#d4c8b2] text-[#2a1415] py-14 sm:py-22 lg:py-28 px-4 sm:px-10 overflow-x-clip border-b border-[#4e0b0c]/14"
    >
      {/* Subtle Architectural Watermark Drifting in Background Parallax */}
      <div
        ref={watermarkRef}
        aria-hidden="true"
        className="pointer-events-none select-none hidden lg:flex flex-col items-center justify-center absolute inset-x-0 top-[34%] z-0 opacity-[0.055] will-change-transform"
      >
        <span className="font-hero uppercase text-[14vw] leading-none tracking-[0.08em] text-[#4e0b0c]">
          CORE XIX
        </span>
      </div>

      <div className="relative z-10 max-w-[1320px] 2xl:max-w-[1440px] mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 sm:pb-14 border-b border-[#4e0b0c]/18">
          <div className="flex flex-col items-start gap-3">
            <span className="core-head-reveal inline-block -rotate-1 bg-[#f1ede4] text-[#4e0b0c] font-serif italic font-semibold text-lg sm:text-xl px-4 py-0.5 rounded-[3px]">
              Core Committee · 19 Members
            </span>
            <h2 className="core-head-reveal font-display font-bold text-[clamp(2rem,4.5vw,3.8rem)] leading-[1.0] text-[#4e0b0c]">
              The{" "}
              <span className="font-serif italic font-semibold text-[#6a494a]">Secretariat</span>{" "}
              leading the chamber.
            </h2>
          </div>

          <p className="core-head-reveal font-arch font-bold text-xs sm:text-sm uppercase tracking-[0.16em] text-[#6a494a]">
            02 Executive Chairs · 17 Core Office-Bearers
          </p>
        </div>

        {/* =============================================================== */}
        {/* TIER 1 — APEX LEADERSHIP: PRESIDENT & VICE PRESIDENT            */}
        {/* =============================================================== */}
        <div className="pt-10 sm:pt-14 pb-12 sm:pb-18">
          <div className="flex items-center justify-center gap-4 mb-7 sm:mb-10">
            <span className="h-px flex-1 max-w-[120px] bg-[#4e0b0c]/22" />
            <span className="font-arch font-bold text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#4e0b0c]">
              Executive Leadership
            </span>
            <span className="h-px flex-1 max-w-[120px] bg-[#4e0b0c]/22" />
          </div>

          <div className="max-w-[920px] mx-auto grid grid-cols-2 gap-3.5 sm:gap-8 lg:gap-12 items-start">
            <div ref={presRef} className="will-change-transform">
              <CoreExecutiveCard member={president} isPresident={true} />
            </div>
            <div ref={vpRef} className="lg:mt-8 will-change-transform">
              <CoreExecutiveCard member={vicePresident} isPresident={false} />
            </div>
          </div>
        </div>

        {/* =============================================================== */}
        {/* TIER 2 — 17 CORE COMMITTEE OFFICE-BEARERS (PARALLAX SHOWCASE)   */}
        {/* =============================================================== */}
        <div className="pt-6 sm:pt-8">
          <div className="flex items-center justify-center gap-4 mb-8 sm:mb-12">
            <span className="h-px flex-1 max-w-[140px] bg-[#4e0b0c]/22" />
            <span className="font-arch font-bold text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#6a494a]">
              Core Secretariat · 17 Members
            </span>
            <span className="h-px flex-1 max-w-[140px] bg-[#4e0b0c]/22" />
          </div>

          {/* Desktop & Laptop (>= 1024px): 3-Column Opposing-Speed Parallax Gallery */}
          <div
            ref={parallaxStageRef}
            className="hidden lg:grid lg:grid-cols-3 gap-7 xl:gap-9 items-start py-6"
          >
            <div ref={colLeftRef} className="flex flex-col gap-7 xl:gap-8 will-change-transform">
              {DESKTOP_COL_LEFT.map((member, idx) => (
                <CoreSecretariatCard key={member.id} member={member} colorIdx={idx} />
              ))}
            </div>

            <div
              ref={colMidRef}
              className="flex flex-col gap-7 xl:gap-8 mt-16 will-change-transform"
            >
              {DESKTOP_COL_MID.map((member, idx) => (
                <CoreSecretariatCard key={member.id} member={member} colorIdx={idx + 1} />
              ))}
            </div>

            <div ref={colRightRef} className="flex flex-col gap-7 xl:gap-8 will-change-transform">
              {DESKTOP_COL_RIGHT.map((member, idx) => (
                <CoreSecretariatCard key={member.id} member={member} colorIdx={idx + 2} />
              ))}
            </div>
          </div>

          {/* Mobile & Tablet (< 1024px): Clean Zero-Overlap 2/3-Column Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:hidden gap-3.5 sm:gap-5">
            {CORE_COMMITTEE_SECRETARIAT.map((member, idx) => (
              <CoreSecretariatCard key={member.id} member={member} colorIdx={idx} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
