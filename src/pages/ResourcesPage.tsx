import { ArrowLeft, ArrowUpRight, FileText } from "lucide-react";
import { MunsocCrestWordmark } from "../components/DiplomaticArt";
import { SafeImage } from "../components/SafeImage";
import { RESOURCES_LIST } from "../data/societyData";

interface ResourcesPageProps {
  onBackHome: () => void;
}

export function ResourcesPage({ onBackHome }: ResourcesPageProps) {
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

          <h1 className="font-monument font-normal uppercase text-[clamp(2.3rem,10.5vw,3.4rem)] sm:text-[clamp(3rem,7.8vw,6.6rem)] leading-[0.9] tracking-[0.03em] text-[#4e0b0c]">
            Resources
          </h1>

          <p className="font-body text-[1rem] sm:text-[1.22rem] leading-[1.68] sm:leading-[1.74] text-[#5d4546] max-w-2xl">
            Official conference brochures, archived event microsites, civic impact reports, and
            delegate handbooks curated by RNSIT MUNSOC.
          </p>
        </div>
      </section>

      {/* Editorial Resource Cards on Dust-Soft Linen */}
      <section
        data-nav-theme="linen"
        className="bg-[#d4c8b2] text-[#2a1415] py-12 sm:py-24 px-4 sm:px-10"
      >
        <div className="max-w-[1260px] 2xl:max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {RESOURCES_LIST.map((item) => {
            const inner = (
              <div className="group h-full rounded-[22px] bg-[#f8f6f2] border border-[#4e0b0c]/14 overflow-hidden shadow-[0_24px_55px_-34px_rgba(78,11,12,0.24)] flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5">
                <div className="relative aspect-[16/9] bg-[#4e0b0c] overflow-hidden">
                  <SafeImage
                    src={item.image}
                    alt={item.imageAlt}
                    className="w-full h-full object-cover object-center transition-transform duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-106"
                  />
                  <span className="absolute top-4 left-4 -rotate-1 bg-[#f1ede4] text-[#4e0b0c] font-serif italic font-medium text-lg px-3.5 py-0.5 rounded-[3px] shadow-sm">
                    {item.badge}
                  </span>
                </div>

                <div className="p-5 sm:p-8 flex-1 flex flex-col justify-between gap-4 sm:gap-5">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-arch text-xs font-semibold uppercase tracking-[0.16em] text-[#6a494a]">
                        Dossier {item.index}
                      </span>
                      <span className="font-arch text-xs uppercase tracking-[0.14em] text-[#5d4546]">
                        {item.status}
                      </span>
                    </div>
                    <h2 className="font-display font-semibold text-2xl sm:text-3xl text-[#4e0b0c] group-hover:text-[#6a494a] transition-colors">
                      {item.title}
                    </h2>
                    <p className="font-body text-[1.02rem] leading-[1.72] text-[#5d4546]">
                      {item.subtitle}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#4e0b0c]/12 flex items-center justify-between gap-3 font-arch font-semibold text-xs uppercase tracking-[0.14em] text-[#4e0b0c]">
                    <span className="inline-flex items-center gap-2">
                      <FileText size={14} className="text-[#6a494a]" aria-hidden="true" />
                      {item.label}
                    </span>
                    {item.href && (
                      <ArrowUpRight
                        size={16}
                        className="text-[#4e0b0c] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </div>
              </div>
            );

            return item.href ? (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="block"
              >
                {inner}
              </a>
            ) : (
              <div key={item.id}>{inner}</div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
