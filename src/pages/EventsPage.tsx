import { useState } from "react";
import { ArrowLeft, ArrowUpRight, Calendar, MapPin } from "lucide-react";
import { EVENTS_LIST, type EventCategory } from "../data/societyData";
import { EventMotifChip, MunsocCrestWordmark } from "../components/DiplomaticArt";
import { GallerySection } from "../components/GallerySection";
import { SafeImage } from "../components/SafeImage";

const FILTER_OPTIONS: readonly ("All" | EventCategory)[] = ["All", "MUN", "Quiz", "Impact"];

interface EventsPageProps {
  onBackHome: () => void;
}

export function EventsPage({ onBackHome }: EventsPageProps) {
  const [category, setCategory] = useState<"All" | EventCategory>("All");
  const filtered =
    category === "All" ? EVENTS_LIST : EVENTS_LIST.filter((e) => e.category === category);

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
            Events
          </h1>

          <p className="font-body text-[1rem] sm:text-[1.22rem] leading-[1.68] sm:leading-[1.74] text-[#5d4546] max-w-2xl">
            Flagship inter-collegiate Model UN conferences, intra-college training councils,
            world-affairs quizzes, and civic action drives hosted by RNSIT MUNSOC.
          </p>

          <div
            role="tablist"
            aria-label="Filter events"
            className="inline-flex flex-wrap items-center gap-1.5 bg-[#d4c8b2]/55 border border-[#4e0b0c]/14 p-1.5 rounded-full mt-2"
          >
            {FILTER_OPTIONS.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-1.5 rounded-full font-arch font-semibold text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                    active
                      ? "bg-[#4e0b0c] text-[#f0ede7]"
                      : "text-[#4e0b0c]/82 hover:text-[#4e0b0c]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Curated Event Dossiers on Dust-Soft Linen */}
      <section
        data-nav-theme="linen"
        className="bg-[#d4c8b2] text-[#2a1415] py-12 sm:py-24 px-4 sm:px-10"
      >
        <div className="max-w-[1320px] 2xl:max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {filtered.map((ev) => (
            <article
              key={ev.id}
              className="group rounded-[22px] bg-[#f8f6f2] border border-[#4e0b0c]/14 overflow-hidden shadow-[0_24px_55px_-34px_rgba(78,11,12,0.26)] flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-[#4e0b0c] overflow-hidden">
                <SafeImage
                  src={ev.image}
                  alt={ev.imageAlt}
                  fallbackTitle={ev.title}
                  className="w-full h-full object-cover object-center transition-transform duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-106"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#360708]/72 via-transparent to-transparent" />
                <div className="absolute top-4 left-4 bg-[#f1ede4]/95 text-[#4e0b0c] font-serif italic font-medium text-lg px-3.5 py-0.5 rounded-[3px]">
                  {ev.edition}
                </div>
                <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#f1ede4]/95 flex items-center justify-center shadow-sm">
                  <EventMotifChip motif={ev.motif} className="w-5 h-5" />
                </div>
                <span className="absolute bottom-3.5 left-4 font-arch font-medium text-xs uppercase tracking-[0.14em] text-[#f0ede7]">
                  {ev.highlightMeta}
                </span>
              </div>

              <div className="p-5 sm:p-8 flex-1 flex flex-col justify-between gap-4 sm:gap-5">
                <div className="flex flex-col gap-3">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="font-display font-semibold text-2xl sm:text-3xl text-[#4e0b0c]">{ev.title}</h2>
                    <span className="font-monument text-xl sm:text-2xl text-[#6a494a]">
                      {ev.shortNum}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-body text-[#5d4546]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={14} className="text-[#4e0b0c]" aria-hidden="true" />
                      {ev.dateLabel}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={14} className="text-[#4e0b0c]" aria-hidden="true" />
                      {ev.location}
                    </span>
                  </div>

                  <p className="font-body text-[0.96rem] sm:text-[1.04rem] leading-[1.68] sm:leading-[1.74] text-[#5d4546]">
                    {ev.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#4e0b0c]/12 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-arch text-xs uppercase tracking-[0.14em] text-[#6a494a] font-semibold">
                    {ev.statusLabel}
                  </span>
                  {ev.hasDedicatedSite && ev.href && (
                    <a
                      href={ev.href}
                      target="_blank"
                      rel="noreferrer"
                      className="diplomatic-btn inline-flex items-center gap-2 bg-[#4e0b0c] text-[#f0ede7] hover:bg-[#6a494a] font-arch font-semibold text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.14em] px-4 sm:px-5 py-2 sm:py-2.5 rounded-full"
                    >
                      <span>Visit {ev.linkLabel}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Complete Circular Spotlight & 38-Photo Archive */}
      <GallerySection />
    </div>
  );
}
