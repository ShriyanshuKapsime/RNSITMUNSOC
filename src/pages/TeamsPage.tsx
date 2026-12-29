import { ArrowLeft } from "lucide-react";
import { MunsocCrestWordmark } from "../components/DiplomaticArt";
import { WingsDeckSection } from "../components/WingsDeckSection";
import { COMMITTEE_WINGS } from "../data/societyData";

interface TeamsPageProps {
  onBackHome: () => void;
}

export function TeamsPage({ onBackHome }: TeamsPageProps) {
  return (
    <div className="min-h-screen bg-[#f1ede4]">
      {/* Warm Light Alabaster Editorial Page Hero */}
      <section
        data-nav-theme="alabaster"
        className="relative bg-[#f1ede4] text-[#4e0b0c] pt-24 sm:pt-36 pb-12 sm:pb-20 px-4 sm:px-10 overflow-hidden border-b border-[#4e0b0c]/12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 bottom-0 opacity-[0.09]"
        >
          <MunsocCrestWordmark fill="#d4c8b2" cutFill="#f1ede4" accentFill="#d4c8b2" showSubline={false} />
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

          <p className="font-body text-[1rem] sm:text-[1.22rem] leading-[1.68] sm:leading-[1.74] text-[#5d4546] max-w-2xl">
            Full Secretariat &amp; core member profiles are being updated shortly. Explore the six
            specialized student wings that run RNSIT Model United Nations Society.
          </p>
        </div>
      </section>

      {/* Interactive Pinned Collector Deck of all Six Wings */}
      <WingsDeckSection />

      {/* Clean Archival Wing Directory Ledger on Sky Slate */}
      <section
        data-nav-theme="sky"
        className="bg-[#c8d5de] text-[#2a1415] py-14 sm:py-24 px-4 sm:px-10 border-t border-[#4e0b0c]/12"
      >
        <div className="max-w-[1180px] mx-auto">
          <p className="font-serif italic text-2xl text-[#4e0b0c] mb-6">
            Directory of Wings
          </p>
          <div className="divide-y divide-[#4e0b0c]/16 border-y border-[#4e0b0c]/16">
            {COMMITTEE_WINGS.map((wing) => (
              <div
                key={wing.index}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-3 items-baseline"
              >
                <span className="md:col-span-2 font-monument text-2xl text-[#6a494a]">
                  {wing.shortNum}
                </span>
                <h3 className="md:col-span-4 font-display font-semibold text-2xl text-[#4e0b0c]">
                  {wing.name}
                </h3>
                <p className="md:col-span-6 font-body text-base leading-relaxed text-[#2a1415]/85">
                  {wing.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
