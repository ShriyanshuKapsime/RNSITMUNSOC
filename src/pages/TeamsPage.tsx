import { ArrowLeft } from "lucide-react";
import { CoreCommitteeSection } from "../components/CoreCommitteeSection";
import { MunsocCrestWordmark } from "../components/DiplomaticArt";
import { SixCommitteesSection } from "../components/SixCommitteesSection";
import { smoothScrollTo } from "../lib/gsapSetup";

interface TeamsPageProps {
  onBackHome: () => void;
}

export function TeamsPage({ onBackHome }: TeamsPageProps) {
  return (
    <div className="min-h-screen bg-[#f1ede4]">
      {/* Warm Light Alabaster Editorial Page Hero with Direct Category Jump Links */}
      <section
        data-nav-theme="alabaster"
        className="relative bg-[#f1ede4] text-[#4e0b0c] pt-24 sm:pt-36 pb-12 sm:pb-18 px-4 sm:px-10 overflow-hidden border-b border-[#4e0b0c]/12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 bottom-0 opacity-[0.09]"
        >
          <MunsocCrestWordmark
            fill="#d4c8b2"
            cutFill="#f1ede4"
            accentFill="#d4c8b2"
            showSubline={false}
          />
        </div>

        <div className="relative z-10 max-w-[1320px] 2xl:max-w-[1440px] mx-auto flex flex-col items-start gap-4 sm:gap-5">
          <button
            type="button"
            onClick={onBackHome}
            className="editorial-link gap-2 font-arch font-semibold text-xs uppercase tracking-[0.18em] text-[#6a494a] hover:text-[#4e0b0c] cursor-pointer"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <h1 className="font-monument font-normal uppercase text-[clamp(2.4rem,11vw,3.4rem)] sm:text-[clamp(3rem,7.8vw,6.6rem)] leading-[0.9] tracking-[0.03em] text-[#4e0b0c]">
            Teams
          </h1>

          <p className="font-body text-[1rem] sm:text-[1.2rem] leading-[1.68] sm:leading-[1.74] text-[#5d4546] max-w-2xl">
            Guided by our 19-member Core Committee—led by the President and Vice President—and
            powered across six specialized student committees driving every summit, publication,
            and campus initiative.
          </p>

          {/* Direct Jump Pills for the Two Team Categories */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => smoothScrollTo("#core-committee", 0)}
              className="diplomatic-btn bg-[#4e0b0c] text-[#f1ede4] hover:bg-[#6a494a] font-arch font-bold text-xs uppercase tracking-[0.14em] px-5 py-2.5 rounded-full cursor-pointer shadow-sm"
            >
              Core Committee · 19
            </button>
            <button
              type="button"
              onClick={() => smoothScrollTo("#six-committees", 0)}
              className="diplomatic-btn bg-[#d4c8b2]/70 hover:bg-[#d4c8b2] text-[#4e0b0c] border border-[#4e0b0c]/18 font-arch font-bold text-xs uppercase tracking-[0.14em] px-5 py-2.5 rounded-full cursor-pointer"
            >
              Six Committees
            </button>
          </div>
        </div>
      </section>

      {/* CATEGORY 1: Core Committee (19 Members — President & Vice President Hierarchy + Parallax) */}
      <CoreCommitteeSection />

      {/* CATEGORY 2: Six Committees ("Our Team" Editorial Typographic Portrait Collage) */}
      <SixCommitteesSection />
    </div>
  );
}
