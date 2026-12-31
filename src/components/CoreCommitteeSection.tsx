import { ArrowDown, ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import { CORE_COMMITTEE_LEADERS, type TeamMember } from "../data/teamData";
import { smoothScrollTo } from "../lib/gsapSetup";
import { CoreSecretariatThread } from "./CoreSecretariatThread";
import { OrganicPortrait } from "./OrganicPortrait";

const SILK_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function CoreExecutivePlate({
  member,
  isPresident,
  entranceDelay,
}: {
  member: TeamMember;
  isPresident: boolean;
  entranceDelay: number;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 26, scale: 0.965 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.74, delay: entranceDelay, ease: SILK_EASE }}
      className="group flex flex-col items-center text-center"
    >
      {/* Large Sculpted Organic Cutout Portrait — Head Pops Proudly Above the Old Bordeaux Shape */}
      <div className="relative w-full max-w-[230px] sm:max-w-[275px] lg:max-w-[290px]">
        <OrganicPortrait
          member={member}
          shapeIndex={isPresident ? 0 : 1}
          variant="bordeaux"
          editorialDuotone={true}
          priority={true}
          className="w-full"
        />
      </div>

      {/* Clean Floating Editorial Typography Directly Below (Zero Bulky Box!) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.56, delay: entranceDelay + 0.14, ease: SILK_EASE }}
        className="mt-2 sm:mt-2.5 flex flex-col items-center gap-0.5"
      >
        <span className="font-arch font-bold text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#6a494a]">
          {isPresident ? "President" : "Vice President"}
        </span>
        <h2 className="font-display font-bold text-lg min-[400px]:text-xl sm:text-[1.65rem] leading-tight text-[#4e0b0c]">
          {member.name}
        </h2>
        <p className="font-serif italic font-semibold text-sm sm:text-base text-[#5f839e]">
          {member.wing}
        </p>
      </motion.div>
    </motion.article>
  );
}

interface CoreCommitteeSectionProps {
  onBackHome: () => void;
}

/**
 * UNIFIED WARM BEIGE (#E6DFD1) CORE COMMITTEE SECTION (19 Members Total):
 * 1. Top Band: Subtle 1-row "Club Members" heading + welcoming staggered entrance for Executive
 *    Leadership (President & Vice President) with maroon organic cutout portraits visible immediately above the fold.
 * 2. Lower Band (Same Seamless Warm Beige Canvas): All 17 remaining Core Secretariat members —
 *    equal size, zero ranking numbers, maroon organic cutout portraits seated ON TOP of our
 *    Hero-style scroll-painted & infinitely flowing Sky-Slate blue stream!
 */
export function CoreCommitteeSection({ onBackHome }: CoreCommitteeSectionProps) {
  const [president, vicePresident] = CORE_COMMITTEE_LEADERS;

  return (
    <section
      id="core-committee"
      data-nav-theme="linen"
      className="relative bg-[#e6dfd1] text-[#2a1415] pt-[76px] sm:pt-[90px] pb-10 sm:pb-16 px-4 sm:px-8 lg:px-10 overflow-x-clip border-b border-[#4e0b0c]/12"
    >
      <div className="relative z-10 max-w-[1340px] 2xl:max-w-[1460px] mx-auto">
        {/* Subtle 1-Row Club Members Top Bar */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.54, ease: SILK_EASE }}
          className="flex flex-wrap items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-[#4e0b0c]/14"
        >
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
            <button
              type="button"
              onClick={onBackHome}
              className="editorial-link inline-flex items-center gap-1.5 font-arch font-bold text-[11px] uppercase tracking-[0.16em] text-[#6a494a] hover:text-[#4e0b0c] cursor-pointer"
            >
              <ArrowLeft size={13} aria-hidden="true" />
              <span>Home</span>
            </button>
            <span aria-hidden="true" className="text-[#4e0b0c]/28">
              /
            </span>
            <h1 className="font-display font-bold text-lg sm:text-xl text-[#4e0b0c] leading-none">
              Club Members
            </h1>
            <span className="hidden sm:inline font-serif italic text-base text-[#6a494a]">
              | Core Committee &amp; Four Committees
            </span>
          </div>

          <button
            type="button"
            onClick={() => smoothScrollTo("#committees", 0)}
            className="editorial-link inline-flex items-center gap-1.5 font-arch font-bold text-[11px] uppercase tracking-[0.16em] text-[#4e0b0c] hover:text-[#6a494a] cursor-pointer"
          >
            <span>Committees</span>
            <ArrowDown size={13} aria-hidden="true" />
          </button>
        </motion.div>

        {/* TIER 1: Welcoming Staggered Reveal for President & Vice President Above the Fold */}
        <div className="pt-5 sm:pt-7 pb-8 sm:pb-10">
          <div className="flex items-center justify-center gap-3.5 mb-3 sm:mb-5">
            <motion.span
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.62, delay: 0.08, ease: SILK_EASE }}
              style={{ transformOrigin: "right center" }}
              className="h-px flex-1 max-w-[96px] bg-[#4e0b0c]/20"
            />
            <motion.span
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.56, delay: 0.06, ease: SILK_EASE }}
              className="font-arch font-bold text-[10.5px] sm:text-xs uppercase tracking-[0.22em] text-[#4e0b0c]"
            >
              Core Committee | Executive Leadership
            </motion.span>
            <motion.span
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.62, delay: 0.08, ease: SILK_EASE }}
              style={{ transformOrigin: "left center" }}
              className="h-px flex-1 max-w-[96px] bg-[#4e0b0c]/20"
            />
          </div>

          <div className="max-w-[740px] mx-auto grid grid-cols-2 gap-4 sm:gap-10 lg:gap-14 items-start">
            <CoreExecutivePlate member={president} isPresident={true} entranceDelay={0.1} />
            <CoreExecutivePlate member={vicePresident} isPresident={false} entranceDelay={0.2} />
          </div>
        </div>

        {/* TIER 2: 17 Equal-Hierarchy Core Secretariat Members ON TOP of Flowing Blue Stream */}
        <CoreSecretariatThread />
      </div>
    </section>
  );
}
